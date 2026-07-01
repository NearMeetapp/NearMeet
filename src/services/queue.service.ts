import "server-only";

import { prisma } from "@/lib/db";
import { globalQueue } from "@/infrastructure/queue/provider";
import type { QueueJobPayload, QueueJobSummary, QueueName } from "@/types/infrastructure.types";

export const queueService = {
  enqueue(queue: QueueName, payload: QueueJobPayload) {
    const id = globalQueue.enqueue(queue, payload);
    void prisma.queueJob
      .create({
        data: {
          id,
          queue,
          name: payload.name,
          payloadJson: payload.data,
          priority: payload.priority ?? "NORMAL",
          maxAttempts: payload.maxAttempts ?? 3,
          scheduledAt: payload.delayMs ? new Date(Date.now() + payload.delayMs) : null,
        },
      })
      .catch(() => undefined);
    return id;
  },

  getDepth(queue?: QueueName) {
    return globalQueue.getDepth(queue);
  },

  getDeadLetterCount() {
    return globalQueue.getDeadLetterCount();
  },

  async listRecent(limit = 50): Promise<QueueJobSummary[]> {
    const jobs = await prisma.queueJob.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return jobs.map((j) => ({
      id: j.id,
      queue: j.queue,
      name: j.name,
      status: j.status,
      priority: j.priority,
      attempts: j.attempts,
      createdAt: j.createdAt.toISOString(),
    }));
  },

  async markCompleted(id: string) {
    return prisma.queueJob.update({
      where: { id },
      data: { status: "COMPLETED", completedAt: new Date() },
    });
  },

  async markFailed(id: string, error: string) {
    return prisma.queueJob.update({
      where: { id },
      data: { status: "FAILED", failedAt: new Date(), errorMessage: error },
    });
  },
};
