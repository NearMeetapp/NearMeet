import "server-only";

import { prisma } from "@/lib/db";
import type { IncidentSummary } from "@/types/infrastructure.types";

export const incidentService = {
  async list(activeOnly = true): Promise<IncidentSummary[]> {
    const incidents = await prisma.incident.findMany({
      where: activeOnly ? { status: { not: "RESOLVED" } } : undefined,
      orderBy: { startedAt: "desc" },
      take: 50,
    });
    return incidents.map((i) => ({
      id: i.id,
      title: i.title,
      severity: i.severity,
      status: i.status,
      startedAt: i.startedAt.toISOString(),
      resolvedAt: i.resolvedAt?.toISOString() ?? null,
    }));
  },

  async create(title: string, description?: string, severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" = "MEDIUM") {
    const incident = await prisma.incident.create({
      data: { title, description, severity, affectedServices: [] },
    });
    await prisma.incidentTimeline.create({
      data: { incidentId: incident.id, message: "Incident created", status: "INVESTIGATING" },
    });
    return incident;
  },

  async addTimeline(incidentId: string, message: string, status?: string) {
    return prisma.incidentTimeline.create({
      data: { incidentId, message, status: status as "INVESTIGATING" | undefined },
    });
  },

  async resolve(incidentId: string) {
    await prisma.incidentTimeline.create({
      data: { incidentId, message: "Incident resolved", status: "RESOLVED" },
    });
    return prisma.incident.update({
      where: { id: incidentId },
      data: { status: "RESOLVED", resolvedAt: new Date() },
    });
  },
};
