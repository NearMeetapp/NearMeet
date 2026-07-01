import "server-only";

import type { AuditAction } from "@prisma/client";

import { prisma } from "@/lib/db";
import type { TransactionClient } from "@/lib/db/transactions";

type ActivityDb = Pick<TransactionClient, "activityLog">;

export async function logMeetingAudit(
  userId: string,
  action: AuditAction,
  entityId: string,
  oldValues?: Record<string, unknown>,
  newValues?: Record<string, unknown>,
) {
  await prisma.auditLog.create({
    data: {
      userId,
      action,
      entityType: "Meeting",
      entityId,
      oldValues: oldValues ?? undefined,
      newValues: newValues ?? undefined,
    },
  });
}

export async function logMeetingActivity(
  userId: string,
  meetingId: string,
  action: string,
  description?: string,
  metadata?: Record<string, unknown>,
  db: ActivityDb = prisma,
) {
  await db.activityLog.create({
    data: {
      userId,
      meetingId,
      action,
      description,
      metadata: metadata ?? undefined,
    },
  });
}
