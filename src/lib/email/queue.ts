import type { EmailQueueJob, SendEmailPayload } from "@/types/communication.types";

type QueueProcessor = (job: EmailQueueJob) => Promise<void>;

class EmailQueue {
  private queue: EmailQueueJob[] = [];
  private processing = false;
  private processor: QueueProcessor | null = null;

  setProcessor(processor: QueueProcessor) {
    this.processor = processor;
  }

  enqueue(job: Omit<EmailQueueJob, "attempts">) {
    this.queue.push({ ...job, attempts: 0 });
    void this.processNext();
  }

  enqueueBatch(jobs: Omit<EmailQueueJob, "attempts">[]) {
    for (const job of jobs) {
      this.queue.push({ ...job, attempts: 0 });
    }
    void this.processNext();
  }

  get pendingCount() {
    return this.queue.length;
  }

  private async processNext() {
    if (this.processing || !this.processor) return;
    const job = this.queue.shift();
    if (!job) return;

    this.processing = true;
    try {
      await this.processor(job);
    } finally {
      this.processing = false;
      if (this.queue.length > 0) void this.processNext();
    }
  }
}

export const emailQueue = new EmailQueue();

export function buildQueueJob(
  id: string,
  payload: SendEmailPayload,
  meta: EmailQueueJob["meta"],
  maxAttempts = 3,
): Omit<EmailQueueJob, "attempts"> {
  return { id, payload, meta, maxAttempts };
}
