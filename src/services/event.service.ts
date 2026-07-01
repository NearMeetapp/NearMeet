import "server-only";

import { prisma } from "@/lib/db";
import { eventBus } from "@/platform/events/bus";
import { buildWebhookHeaders } from "@/platform/webhooks/signing";
import type { PlatformEventType } from "@/types/platform.types";

export const eventService = {
  async publish(
    eventType: PlatformEventType | string,
    payload: Record<string, unknown>,
    organizationId?: string,
  ) {
    const log = await prisma.eventLog.create({
      data: { organizationId, eventType, payload, status: "PENDING" },
    });

    try {
      await eventBus.emit(eventType, payload);
      await this.dispatchWebhooks(organizationId, eventType, payload);
      await prisma.eventLog.update({
        where: { id: log.id },
        data: { status: "PROCESSED", processedAt: new Date() },
      });
    } catch {
      await prisma.eventLog.update({
        where: { id: log.id },
        data: { status: "FAILED", processedAt: new Date() },
      });
    }

    return log;
  },

  async dispatchWebhooks(
    organizationId: string | undefined,
    eventType: string,
    payload: Record<string, unknown>,
  ) {
    if (!organizationId) return;

    const webhookEvent = eventType.replace(/([A-Z])/g, ".$1").toLowerCase().replace(/^\./, "");
    const hooks = await prisma.organizationWebhook.findMany({
      where: { organizationId, isActive: true },
    });

    for (const hook of hooks) {
      if (hook.events.length > 0 && !hook.events.includes(webhookEvent) && !hook.events.includes("*")) {
        continue;
      }

      const body = JSON.stringify({ event: webhookEvent, data: payload, timestamp: Date.now() });
      const delivery = await prisma.webhookDelivery.create({
        data: {
          organizationId,
          organizationWebhookId: hook.id,
          eventType: webhookEvent,
          payload: payload as object,
          status: "PENDING",
        },
      });

      try {
        const headers = buildWebhookHeaders(hook.secret, body);
        const res = await fetch(hook.url, { method: "POST", headers, body });
        await prisma.webhookDelivery.update({
          where: { id: delivery.id },
          data: {
            status: res.ok ? "DELIVERED" : "FAILED",
            attempts: 1,
            responseCode: res.status,
            responseBody: (await res.text()).slice(0, 2000),
            deliveredAt: res.ok ? new Date() : undefined,
            nextRetryAt: res.ok ? undefined : new Date(Date.now() + 60_000),
          },
        });
      } catch {
        await prisma.webhookDelivery.update({
          where: { id: delivery.id },
          data: { status: "FAILED", attempts: 1, nextRetryAt: new Date(Date.now() + 60_000) },
        });
      }
    }
  },

  async list(organizationId: string, limit = 50) {
    return prisma.eventLog.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  },

  async replayDelivery(deliveryId: string) {
    const delivery = await prisma.webhookDelivery.findUniqueOrThrow({
      where: { id: deliveryId },
      include: { webhook: true },
    });
    const body = JSON.stringify({
      event: delivery.eventType,
      data: delivery.payload,
      timestamp: Date.now(),
      replay: true,
    });
    const headers = buildWebhookHeaders(delivery.webhook.secret, body);
    const res = await fetch(delivery.webhook.url, { method: "POST", headers, body });
    return prisma.webhookDelivery.update({
      where: { id: deliveryId },
      data: {
        attempts: { increment: 1 },
        status: res.ok ? "DELIVERED" : "RETRYING",
        responseCode: res.status,
        deliveredAt: res.ok ? new Date() : undefined,
      },
    });
  },
};
