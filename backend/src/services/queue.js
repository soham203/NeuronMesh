/**
 * BullMQ Job Queue Service
 * Manages training job queues via Redis + BullMQ.
 */
const { Queue, Worker } = require("bullmq");

const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";

// Parse Redis URL for BullMQ connection
function getRedisConnection() {
    try {
        const url = new URL(REDIS_URL);
        return {
            host: url.hostname,
            port: parseInt(url.port) || 6379,
        };
    } catch {
        return { host: "localhost", port: 6379 };
    }
}

let trainingQueue;

/**
 * Initialize the training job queue and worker
 */
async function initQueue() {
    const connection = getRedisConnection();

    trainingQueue = new Queue("training-jobs", { connection });

    // Worker processes training job requests
    const worker = new Worker(
        "training-jobs",
        async (job) => {
            console.log(`[Queue] Processing training job: ${job.data.jobId}`);

            // Call the training orchestrator API
            try {
                const response = await fetch(
                    `${process.env.ORCHESTRATOR_URL || "http://localhost:8000"}/start-training`,
                    {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(job.data),
                    }
                );

                if (!response.ok) {
                    throw new Error(`Orchestrator returned ${response.status}`);
                }

                const result = await response.json();
                console.log(`[Queue] Training started for job ${job.data.jobId}:`, result);
                return result;
            } catch (err) {
                console.error(`[Queue] Failed to start training for job ${job.data.jobId}:`, err.message);
                throw err;
            }
        },
        { connection, concurrency: 5 }
    );

    worker.on("completed", (job) => {
        console.log(`[Queue] Job ${job.id} completed`);
    });

    worker.on("failed", (job, err) => {
        console.error(`[Queue] Job ${job?.id} failed:`, err.message);
    });

    return trainingQueue;
}

/**
 * Add a training job to the queue
 */
async function addTrainingJob(data) {
    if (!trainingQueue) {
        throw new Error("Queue not initialized");
    }
    return trainingQueue.add("train", data, {
        attempts: 3,
        backoff: { type: "exponential", delay: 5000 },
    });
}

module.exports = { initQueue, addTrainingJob };
