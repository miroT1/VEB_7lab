import { randomUUID } from 'node:crypto';
import { indexTelegram } from './indexing.mjs';

const queue = [];
const jobs = new Map();
let running = false;

export function enqueueIndexing(onUpdate = () => {}) {
    const job = {
        jobId: randomUUID(),
        stage: 'queued',
        processed: 0,
        total: 0
    };

    jobs.set(job.jobId, job);
    queue.push({ job, onUpdate });

    setImmediate(runNext);

    return { ...job };
}

async function runNext() {
    if (running || !queue.length) return;

    running = true;

    const { job, onUpdate } = queue.shift();

    function update(data) {
        Object.assign(job, data);
        onUpdate({ ...job });
    }

    try {
        update({ stage: 'preparing' });

        const result = await indexTelegram(update);

        update({ stage: 'completed', result });
    } catch (error) {
        update({
            stage: 'failed',
            error: error.message
        });
    } finally {
        running = false;
        setImmediate(runNext);
    }
}

export function getJob(jobId) {
    return jobs.get(jobId) ?? null;
}