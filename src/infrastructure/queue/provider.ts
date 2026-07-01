import type { QueueName, QueuePriority } from "@/types/infrastructure.types";

export interface QueueJobPayload {
  name: string;
  data: Record<string, unknown>;
  priority?: QueuePriority;
  delayMs?: number;
  maxAttempts?: number;
}

export interface QueueProcessor {
  (job: { id: string; name: string; data: Record<string, unknown>; attempts: number }): Promise<void>;
}

interface InternalJob {
  id: string;
  queue: QueueName;
  name: string;
  data: Record<string, unknown>;
  priority: QueuePriority;
  attempts: number;
  maxAttempts: number;
  scheduledAt: number;
  status: "pending" | "processing" | "completed" | "failed" | "dead-letter";
}

const PRIORITY_ORDER: Record<QueuePriority, number> = {
  CRITICAL: 0,
  HIGH: 1,
  NORMAL: 2,
  LOW: 3,
};

export class InMemoryQueue {
  private jobs: InternalJob[] = [];
  private processors = new Map<QueueName, QueueProcessor>();
  private processing = false;
  private deadLetter: InternalJob[] = [];

  register(queue: QueueName, processor: QueueProcessor) {
    this.processors.set(queue, processor);
  }

  enqueue(queue: QueueName, payload: QueueJobPayload): string {
    const id = crypto.randomUUID();
    this.jobs.push({
      id,
      queue,
      name: payload.name,
      data: payload.data,
      priority: payload.priority ?? "NORMAL",
      attempts: 0,
      maxAttempts: payload.maxAttempts ?? 3,
      scheduledAt: Date.now() + (payload.delayMs ?? 0),
      status: payload.delayMs ? "pending" : "pending",
    });
    this.jobs.sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);
    void this.process();
    return id;
  }

  getDepth(queue?: QueueName) {
    return queue ? this.jobs.filter((j) => j.queue === queue && j.status === "pending").length : this.jobs.filter((j) => j.status === "pending").length;
  }

  getDeadLetterCount() {
    return this.deadLetter.length;
  }

  private async process() {
    if (this.processing) return;
    this.processing = true;
    try {
      while (true) {
        const now = Date.now();
        const idx = this.jobs.findIndex((j) => j.status === "pending" && j.scheduledAt <= now);
        if (idx === -1) break;
        const job = this.jobs[idx]!;
        const processor = this.processors.get(job.queue);
        if (!processor) break;
        job.status = "processing";
        job.attempts += 1;
        try {
          await processor({ id: job.id, name: job.name, data: job.data, attempts: job.attempts });
          job.status = "completed";
          this.jobs.splice(idx, 1);
        } catch {
          if (job.attempts >= job.maxAttempts) {
            job.status = "dead-letter";
            this.deadLetter.push(job);
            this.jobs.splice(idx, 1);
          } else {
            job.status = "pending";
            job.scheduledAt = Date.now() + 1000 * job.attempts;
          }
        }
      }
    } finally {
      this.processing = false;
    }
  }
}

export const globalQueue = new InMemoryQueue();
