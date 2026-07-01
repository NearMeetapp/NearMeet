import "server-only";

import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/rbac/check";
import { PERMISSIONS } from "@/lib/rbac/permissions";
import type { InvoiceSummary, SeatSummary } from "@/types/saas.types";

export const billingService = {
  async audit(
    organizationId: string,
    userId: string | undefined,
    action: string,
    entityType: string,
    entityId: string,
    metadata?: Record<string, unknown>,
  ) {
    return prisma.auditBilling.create({
      data: { organizationId, userId, action, entityType, entityId, metadataJson: metadata },
    });
  },

  async syncQuotasFromPlan(organizationId: string, planId: string) {
    const plan = await prisma.subscriptionPlan.findUniqueOrThrow({ where: { id: planId } });
    const limits = plan.limitsJson as Record<string, number>;

    await prisma.meetingQuota.upsert({
      where: { organizationId },
      update: {
        maxConcurrent: limits.maxMeetings ?? 10,
        maxParticipants: limits.maxParticipants ?? 100,
      },
      create: {
        organizationId,
        maxConcurrent: limits.maxMeetings ?? 10,
        maxParticipants: limits.maxParticipants ?? 100,
      },
    });

    await prisma.storageQuota.upsert({
      where: { organizationId },
      update: { limitGb: limits.storageGb ?? 10 },
      create: { organizationId, limitGb: limits.storageGb ?? 10 },
    });

    await prisma.aIQuota.upsert({
      where: { organizationId },
      update: { maxRequests: limits.aiCredits ?? 1000, maxTokens: (limits.aiCredits ?? 1000) * 1000 },
      create: {
        organizationId,
        maxRequests: limits.aiCredits ?? 1000,
        maxTokens: (limits.aiCredits ?? 1000) * 1000,
      },
    });

    await prisma.recordingQuota.upsert({
      where: { organizationId },
      update: { maxStorageGb: limits.storageGb ?? 50 },
      create: { organizationId, maxStorageGb: limits.storageGb ?? 50 },
    });
  },

  async getBillingOverview(userId: string, organizationId: string) {
    await requirePermission(userId, organizationId, PERMISSIONS.BILLING_MANAGE);
    const [sub, address, methods, trial] = await Promise.all([
      prisma.organizationSubscription.findUnique({
        where: { organizationId },
        include: { plan: true },
      }),
      prisma.billingAddress.findFirst({ where: { organizationId, isDefault: true } }),
      prisma.paymentMethod.findMany({ where: { organizationId }, take: 5 }),
      prisma.trial.findFirst({ where: { organizationId }, orderBy: { createdAt: "desc" } }),
    ]);
    return { subscription: sub, address, methods, trial };
  },
};

export const invoiceService = {
  async list(userId: string, organizationId: string): Promise<InvoiceSummary[]> {
    await requirePermission(userId, organizationId, PERMISSIONS.BILLING_MANAGE);
    const invoices = await prisma.invoice.findMany({
      where: { organizationId },
      orderBy: { issuedAt: "desc" },
      take: 50,
    });
    return invoices.map((i) => ({
      id: i.id,
      number: i.number,
      amountCents: i.amountCents,
      currency: i.currency,
      status: i.paidAt ? "PAID" : "OPEN",
      issuedAt: i.issuedAt.toISOString(),
      dueAt: i.dueAt?.toISOString() ?? null,
      paidAt: i.paidAt?.toISOString() ?? null,
    }));
  },

  async createDraft(organizationId: string, items: Array<{ description: string; amountCents: number }>) {
    const count = await prisma.invoice.count({ where: { organizationId } });
    const number = `INV-${String(count + 1).padStart(5, "0")}`;
    const total = items.reduce((s, i) => s + i.amountCents, 0);
    const dueAt = new Date();
    dueAt.setDate(dueAt.getDate() + 30);

    const invoice = await prisma.invoice.create({
      data: {
        organizationId,
        number,
        amountCents: total,
        dueAt,
      },
    });

    for (const item of items) {
      await prisma.invoiceItem.create({
        data: {
          invoiceId: invoice.id,
          organizationId,
          description: item.description,
          amountCents: item.amountCents,
          unitPriceCents: item.amountCents,
        },
      });
    }

    return invoice;
  },
};

export const seatService = {
  async list(userId: string, organizationId: string): Promise<SeatSummary[]> {
    await requirePermission(userId, organizationId, PERMISSIONS.BILLING_MANAGE);
    const seats = await prisma.seatAssignment.findMany({
      where: { organizationId, status: { not: "REMOVED" } },
      orderBy: { createdAt: "desc" },
    });
    return seats.map((s) => ({
      id: s.id,
      userId: s.userId,
      email: s.email,
      status: s.status,
      assignedAt: s.assignedAt?.toISOString() ?? null,
    }));
  },

  async assign(userId: string, organizationId: string, targetUserId: string) {
    await requirePermission(userId, organizationId, PERMISSIONS.BILLING_MANAGE);
    const existing = await prisma.seatAssignment.findFirst({
      where: { organizationId, userId: targetUserId },
    });
    if (existing) {
      return prisma.seatAssignment.update({
        where: { id: existing.id },
        data: { status: "ASSIGNED", assignedAt: new Date(), removedAt: null },
      });
    }
    return prisma.seatAssignment.create({
      data: {
        organizationId,
        userId: targetUserId,
        status: "ASSIGNED",
        assignedAt: new Date(),
      },
    });
  },

  async invite(userId: string, organizationId: string, email: string) {
    await requirePermission(userId, organizationId, PERMISSIONS.BILLING_MANAGE);
    return prisma.seatAssignment.create({
      data: { organizationId, email, status: "PENDING" },
    });
  },

  async remove(userId: string, organizationId: string, seatId: string) {
    await requirePermission(userId, organizationId, PERMISSIONS.BILLING_MANAGE);
    return prisma.seatAssignment.update({
      where: { id: seatId },
      data: { status: "REMOVED", removedAt: new Date() },
    });
  },
};
