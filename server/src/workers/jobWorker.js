import Job from '../models/Job.model.js';
import User from '../models/User.model.js';
import IngestionPipeline from '../services/rag/IngestionPipeline.js';

/**
 * MongoDB-based job queue worker
 * Polls for pending jobs and processes them
 */
class JobWorker {
    constructor() {
        this.isRunning = false;
        this.pollInterval = 5000; // 5 seconds
        this.handlers = {
            'document:ingest': this.processIngestion.bind(this),
        };
    }

    /**
     * Start the worker
     */
    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        console.log('[JobWorker] Started');
        this.poll();
    }

    /**
     * Stop the worker
     */
    stop() {
        this.isRunning = false;
        console.log('[JobWorker] Stopped');
    }

    /**
     * Poll for pending jobs
     */
    async poll() {
        while (this.isRunning) {
            try {
                // Find and claim a job atomically
                const job = await Job.findOneAndUpdate(
                    {
                        status: 'waiting',
                        processAfter: { $lte: new Date() },
                    },
                    {
                        $set: { status: 'active' },
                        $inc: { attempts: 1 },
                    },
                    {
                        sort: { processAfter: 1 },
                        new: true,
                    }
                );

                if (job) {
                    await this.processJob(job);
                } else {
                    // No jobs, wait before polling again
                    await this.sleep(this.pollInterval);
                }
            } catch (error) {
                console.error('[JobWorker] Poll error:', error);
                await this.sleep(this.pollInterval);
            }
        }
    }

    /**
     * Process a single job
     */
    async processJob(job) {
        const handler = this.handlers[job.name];
        if (!handler) {
            console.error(`[JobWorker] No handler for job type: ${job.name}`);
            job.status = 'failed';
            job.error = `Unknown job type: ${job.name}`;
            await job.save();
            return;
        }

        try {
            console.log(`[JobWorker] Processing job ${job._id}: ${job.name}`);
            const result = await handler(job.data);

            job.status = 'completed';
            job.result = result;
            await job.save();

            console.log(`[JobWorker] Completed job ${job._id}`);
        } catch (error) {
            console.error(`[JobWorker] Failed job ${job._id}:`, error);

            if (job.attempts >= job.maxAttempts) {
                job.status = 'failed';
                job.error = error.message;
            } else {
                // Retry with exponential backoff
                job.status = 'waiting';
                job.processAfter = new Date(Date.now() + Math.pow(2, job.attempts) * 1000);
            }
            await job.save();
        }
    }

    /**
     * Handler: Document Ingestion
     */
    async processIngestion(data) {
        const { documentId, userId } = data;

        // Get user settings for embeddings
        const user = await User.findById(userId);
        const userSettings = {
            providerSettings: user?.providerSettings || {},
            embeddingProvider: user?.providerSettings?.openai?.enabled ? 'openai' : 'ollama',
        };

        const pipeline = new IngestionPipeline(userSettings);
        return await pipeline.process(documentId);
    }

    /**
     * Sleep utility
     */
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Singleton instance
const jobWorker = new JobWorker();

export default jobWorker;
