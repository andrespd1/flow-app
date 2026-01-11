import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import { BaseQueueItem, QueueStorage, QueueActionHandler, QueueConfig } from './types';

export class QueueService {
	private readonly handlers: Map<string, QueueActionHandler>;
	private isProcessing = false;
	private processingPromise: Promise<void> | null = null;

	constructor(
		private readonly config: QueueConfig,
		handlers: QueueActionHandler[],
	) {
		this.handlers = new Map();
		handlers.forEach((handler) => {
			this.handlers.set(handler.type, handler);
		});
	}

	/**
	 * Add an action to the queue
	 */
	async enqueue<T extends BaseQueueItem>(
		item: Omit<T, 'id' | 'status' | 'attempts' | 'nextRetryAt' | 'lastError' | 'createdAt' | 'updatedAt'>,
	): Promise<{ success: boolean; queueId?: string; error?: string }> {
		try {
			// Cleanup old failures
			await this.cleanupOldFailures();

			// Check queue size
			const queue = await this.loadQueue();
			if (queue.items.length >= this.config.maxQueueSize) {
				return {
					success: false,
					error: 'Upload queue is full. Please check your network connection.',
				};
			}

			// Create queue item
			const queueId = Crypto.randomUUID();
			const queueItem: BaseQueueItem = {
				...item,
				id: queueId,
				status: 'pending',
				attempts: 0,
				nextRetryAt: null,
				lastError: null,
				createdAt: Date.now(),
				updatedAt: Date.now(),
			} as BaseQueueItem;

			// Add to queue
			queue.items.push(queueItem);
			await this.saveQueue(queue);

			// Trigger processing in background
			this.processQueue().catch((error) => {
				console.error('Queue processing failed:', error);
			});

			return { success: true, queueId };
		} catch (error) {
			console.error('Failed to enqueue action:', error);
			return {
				success: false,
				error: error instanceof Error ? error.message : 'Failed to queue action',
			};
		}
	}

	/**
	 * Process all pending items in the queue
	 */
	async processQueue(): Promise<void> {
		if (this.isProcessing) {
			return this.processingPromise || Promise.resolve();
		}

		this.isProcessing = true;
		this.processingPromise = this._processQueueInternal();

		try {
			await this.processingPromise;
		} finally {
			this.isProcessing = false;
			this.processingPromise = null;
		}
	}

	/**
	 * Internal queue processing logic
	 */
	private async _processQueueInternal(): Promise<void> {
		const queue = await this.loadQueue();
		const now = Date.now();

		// Filter items ready for processing
		const readyItems = queue.items.filter(
			(item) => item.status !== 'failed' && (item.nextRetryAt === null || item.nextRetryAt <= now),
		);

		if (readyItems.length === 0) {
			return;
		}

		// Process each item sequentially
		for (const item of readyItems) {
			await this.processItem(item);
		}
	}

	/**
	 * Process a single queue item
	 */
	private async processItem(item: BaseQueueItem): Promise<void> {
		const handler = this.handlers.get(item.type);
		if (!handler) {
			console.error(`No handler found for action type: ${item.type}`);
			await this.updateItemStatus(item.id, 'failed', `No handler for type: ${item.type}`);
			return;
		}

		try {
			// Update status to processing
			await this.updateItemStatus(item.id, 'processing');

			// Execute action
			const result = await handler.execute(item);

			if (result.success) {
				// Success: call success hook and remove from queue
				if (handler.onSuccess) {
					await handler.onSuccess(item, result);
				}
				await this.removeFromQueue(item.id);
			} else {
				// Failed: check if we should retry
				const shouldRetry =
					result.shouldRetry ?? (handler.shouldRetry
							? handler.shouldRetry(item, result.error || 'Unknown error')
							: item.attempts < item.maxAttempts);

				if (shouldRetry && item.attempts < item.maxAttempts) {
					// Schedule retry with exponential backoff
					const nextDelay = this.config.retryDelays[item.attempts] || this.config.retryDelays.at(-1);
					if (nextDelay) {
						const nextRetryAt = Date.now() + nextDelay;

						await this.updateItemForRetry(item.id, {
							attempts: item.attempts + 1,
							nextRetryAt,
							lastError: result.error || 'Action failed',
							status: 'pending',
						});
					}
				} else {
					// Permanent failure
					await this.updateItemStatus(item.id, 'failed', result.error);
					if (handler.onFailure) {
						await handler.onFailure(item, result.error || 'Action failed after max attempts');
					}
				}
			}
		} catch (error) {
			console.error(`Error processing queue item ${item.id}:`, error);

			const errorMessage = error instanceof Error ? error.message : 'Unexpected error';
			const shouldRetry = item.attempts < item.maxAttempts;

			if (shouldRetry) {
				const nextDelay = this.config.retryDelays[item.attempts] || this.config.retryDelays.at(-1);
				if (nextDelay) {
					await this.updateItemForRetry(item.id, {
						attempts: item.attempts + 1,
						nextRetryAt: Date.now() + nextDelay,
						lastError: errorMessage,
						status: 'pending',
					});
				}
			} else {
				await this.updateItemStatus(item.id, 'failed', errorMessage);
				if (handler.onFailure) {
					await handler.onFailure(item, errorMessage);
				}
			}
		}
	}

	/**
	 * Retry a failed item
	 */
	async retryFailed(queueId: string): Promise<void> {
		const queue = await this.loadQueue();
		const item = queue.items.find((i) => i.id === queueId);

		if (item?.status !== 'failed') {
			return;
		}

		await this.updateItemForRetry(queueId, {
			attempts: 0,
			nextRetryAt: null,
			lastError: null,
			status: 'pending',
		});

		await this.processQueue();
	}

	/**
	 * Discard a failed item
	 */
	async discardFailed(queueId: string): Promise<void> {
		const queue = await this.loadQueue();
		const item = queue.items.find((i) => i.id === queueId);

		if (!item) {
			return;
		}

		const handler = this.handlers.get(item.type);
		if (handler?.onFailure) {
			await handler.onFailure(item, 'Discarded by user');
		}

		await this.removeFromQueue(queueId);
	}

	/**
	 * Get all failed items
	 */
	async getFailedItems(): Promise<BaseQueueItem[]> {
		const queue = await this.loadQueue();
		return queue.items.filter((item) => item.status === 'failed');
	}

	/**
	 * Clear retry delays (reset nextRetryAt for all pending items)
	 */
	async clearRetryDelays(): Promise<void> {
		const queue = await this.loadQueue();
		let modified = false;

		queue.items.forEach((item) => {
			if (item.status === 'pending' && item.nextRetryAt !== null) {
				item.nextRetryAt = null;
				modified = true;
			}
		});

		if (modified) {
			await this.saveQueue(queue);
		}
	}

	/**
	 * Get items by action type
	 */
	async getItemsByType(type: string): Promise<BaseQueueItem[]> {
		const queue = await this.loadQueue();
		return queue.items.filter((item) => item.type === type);
	}

	/**
	 * Get queue status for a specific item
	 */
	async getQueueStatus(predicate: (item: BaseQueueItem) => boolean): Promise<{
		isPending: boolean;
		isFailed: boolean;
		queueId?: string;
	}> {
		const queue = await this.loadQueue();
		const item = queue.items.find(predicate);

		if (!item) {
			return { isPending: false, isFailed: false };
		}

		return {
			isPending: item.status === 'pending' || item.status === 'processing',
			isFailed: item.status === 'failed',
			queueId: item.id,
		};
	}

	/**
	 * Load queue from storage
	 */
	private async loadQueue(): Promise<QueueStorage> {
		try {
			const data = await AsyncStorage.getItem(this.config.storageKey);
			if (!data) {
				return { items: [], version: 1 };
			}

			const queue: QueueStorage = JSON.parse(data);

			// Reset stale "processing" items to "pending"
			queue.items.forEach((item) => {
				if (item.status === 'processing') {
					item.status = 'pending';
					item.nextRetryAt = null;
				}
			});

			return queue;
		} catch (error) {
			console.error('Failed to load queue:', error);
			return { items: [], version: 1 };
		}
	}

	/**
	 * Save queue to storage
	 */
	private async saveQueue(queue: QueueStorage): Promise<void> {
		try {
			await AsyncStorage.setItem(this.config.storageKey, JSON.stringify(queue));
		} catch (error) {
			console.error('Failed to save queue:', error);
		}
	}

	/**
	 * Remove item from queue
	 */
	private async removeFromQueue(queueId: string): Promise<void> {
		const queue = await this.loadQueue();
		queue.items = queue.items.filter((item) => item.id !== queueId);
		await this.saveQueue(queue);
	}

	/**
	 * Update item status
	 */
	private async updateItemStatus(
		queueId: string,
		status: BaseQueueItem['status'],
		error?: string,
	): Promise<void> {
		const queue = await this.loadQueue();
		const item = queue.items.find((i) => i.id === queueId);

		if (item) {
			item.status = status;
			item.updatedAt = Date.now();
			if (error) {
				item.lastError = error;
			}
			await this.saveQueue(queue);
		}
	}

	/**
	 * Update item for retry
	 */
	private async updateItemForRetry(
		queueId: string,
		updates: Partial<Pick<BaseQueueItem, 'attempts' | 'nextRetryAt' | 'lastError' | 'status'>>,
	): Promise<void> {
		const queue = await this.loadQueue();
		const item = queue.items.find((i) => i.id === queueId);

		if (item) {
			Object.assign(item, updates);
			item.updatedAt = Date.now();
			await this.saveQueue(queue);
		}
	}

	/**
	 * Cleanup old failed items
	 */
	private async cleanupOldFailures(): Promise<void> {
		const queue = await this.loadQueue();
		const threshold = Date.now() - this.config.cleanupThresholdDays * 24 * 60 * 60 * 1000;

		const itemsToRemove = queue.items.filter(
			(item) => item.status === 'failed' && item.createdAt < threshold,
		);

		// Call onFailure for cleaned up items
		for (const item of itemsToRemove) {
			const handler = this.handlers.get(item.type);
			if (handler?.onFailure) {
				try {
					await handler.onFailure(item, 'Cleaned up (too old)');
				} catch (error) {
					console.error('Error in cleanup onFailure:', error);
				}
			}
		}

		queue.items = queue.items.filter((item) => !(item.status === 'failed' && item.createdAt < threshold));

		if (itemsToRemove.length > 0) {
			await this.saveQueue(queue);
		}
	}
}
