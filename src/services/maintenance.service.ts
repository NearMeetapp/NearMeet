import "server-only";

import { prisma } from "@/lib/db";
import type { MaintenanceSummary } from "@/types/infrastructure.types";

export const maintenanceService = {
  async list(): Promise<MaintenanceSummary[]> {
    const windows = await prisma.maintenanceWindow.findMany({
      orderBy: { startsAt: "desc" },
      take: 20,
    });
    return windows.map((w) => ({
      id: w.id,
      title: w.title,
      startsAt: w.startsAt.toISOString(),
      endsAt: w.endsAt.toISOString(),
      isActive: w.isActive,
    }));
  },

  async getActive() {
    const now = new Date();
    return prisma.maintenanceWindow.findFirst({
      where: { isActive: true, startsAt: { lte: now }, endsAt: { gte: now } },
    });
  },

  async schedule(title: string, startsAt: Date, endsAt: Date, description?: string) {
    return prisma.maintenanceWindow.create({
      data: { title, description, startsAt, endsAt },
    });
  },
};

export const schedulerService = {
  async scheduleJob(queue: string, name: string, runAt: Date, data: Record<string, unknown>) {
    const delayMs = Math.max(0, runAt.getTime() - Date.now());
    const { queueService } = await import("@/services/queue.service");
    return queueService.enqueue(queue as Parameters<typeof queueService.enqueue>[0], {
      name,
      data,
      delayMs,
    });
  },
};
