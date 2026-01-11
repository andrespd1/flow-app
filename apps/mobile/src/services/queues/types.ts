/**
 * Base queue item that all actions extend
 */
export interface BaseQueueItem<TPayload = unknown> {
	id: string;
	type: string;
	payload: TPayload;
	status: 'pending' | 'processing' | 'failed';
	attempts: number;
	maxAttempts: number;
	nextRetryAt: number | null;
	lastError: string | null;
	createdAt: number;
	updatedAt: number;
}

/**
 * Generic queue storage structure
 */
export interface QueueStorage<T extends BaseQueueItem = BaseQueueItem> {
	items: T[];
	version: number;
}

/**
 * Result of executing a queue action
 */
export interface ActionResult {
	success: boolean;
	error?: string;
	shouldRetry?: boolean;
}

/**
 * Handler interface for queue actions
 */
export interface QueueActionHandler<TItem extends BaseQueueItem = BaseQueueItem> {
	readonly type: string;
	execute(item: TItem): Promise<ActionResult>;
	onSuccess?(item: TItem, result: ActionResult): Promise<void>;
	onFailure?(item: TItem, error: string): Promise<void>;
	shouldRetry?(item: TItem, error: string): boolean;
}

/**
 * Configuration for queue service
 */
export interface QueueConfig {
	storageKey: string;
	maxQueueSize: number;
	retryDelays: number[];
	cleanupThresholdDays: number;
}

/**
 * Photo upload action payload
 */
export interface PhotoUploadPayload {
	promptId: string;
	promptTitle: string;
	eventId: string;
	backImagePath: string;
	frontImagePath: string;
}

/**
 * Photo upload queue item
 */
export type PhotoUploadQueueItem = BaseQueueItem<PhotoUploadPayload>;
