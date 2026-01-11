import { QueueService } from './queueService';
import { photoUploadHandler } from './handlers';

// Storage keys
const PHOTO_UPLOAD_QUEUE_KEY = 'flow_photo_upload_queue';

// Queue configuration
const RETRY_DELAYS = [1000, 5000, 15000]; // 1s, 5s, 15s
const MAX_QUEUE_SIZE = 10;
const CLEANUP_THRESHOLD_DAYS = 7;

/**
 * Photo upload queue service
 */
export const photoUploadQueue = new QueueService(
	{
		storageKey: PHOTO_UPLOAD_QUEUE_KEY,
		maxQueueSize: MAX_QUEUE_SIZE,
		retryDelays: RETRY_DELAYS,
		cleanupThresholdDays: CLEANUP_THRESHOLD_DAYS,
	},
	[photoUploadHandler],
);

// Re-export types for convenience
export * from './types';
export * from './handlers';
