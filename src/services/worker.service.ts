import "server-only";

import { prisma } from "@/lib/db";
import { listWorkers, registerWorker } from "@/infrastructure/workers/registry";
import type { WorkerSummary } from "@/types/infrastructure.types";

export const workerService = {
  register(name: string, queue: string, handler: (data: Record<string, unknown>) => Promise<void>) {
    registerWorker({ name, queue, handler });
  },

  listRegistered() {
    return listWorkers().map((w) => ({ name: w.name, queue: w.queue }));
  },

  async list(): Promise<WorkerSummary[]> {
    const workers = await prisma.worker.findMany({ orderBy: { name: "asc" } });
    return workers.map((w) => ({
      id: w.id,
      name: w.name,
      queue: w.queue,
      status: w.status,
      lastHeartbeat: w.lastHeartbeat?.toISOString() ?? null,
    }));
  },

  async heartbeat(workerId: string) {
    return prisma.worker.update({
      where: { id: workerId },
      data: { lastHeartbeat: new Date(), status: "RUNNING" },
    });
  },

  async recordExecution(workerId: string, success: boolean, durationMs: number, jobId?: string, error?: string) {
    return prisma.workerExecution.create({
      data: { workerId, jobId, success, durationMs, errorMessage: error },
    });
  },
};
