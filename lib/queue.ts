import { Queue } from 'bullmq';
import { redis } from './redis';

export const IMAGE_QUEUE = 'image-generation';

export const imageQueue = new Queue(IMAGE_QUEUE, { connection: redis });
