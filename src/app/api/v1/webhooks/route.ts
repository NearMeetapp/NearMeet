import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { requirePlatformAuth, withPlatformLogging } from "@/platform/api/middleware";
import { apiService } from "@/services/api.service";
import { eventService } from "@/services/event.service";
import { randomBytes } from "node:crypto";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const authResult = await requirePlatformAuth(request, "read:organizations");
  if ("error" in authResult) return authResult.error;
  const orgId = authResult.auth.organizationId;
  if (!orgId) return NextResponse.json({ error: "organizationId required" }, { status: 400 });

  const view = new URL(request.url).searchParams.get("view");
  if (view === "deliveries") {
    const deliveries = await prisma.webhookDelivery.findMany({
      where: { organizationId: orgId },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return NextResponse.json({ data: deliveries });
  }

  const webhooks = await prisma.organizationWebhook.findMany({
    where: { organizationId: orgId },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ data: webhooks });
}

export async function POST(request: Request) {
  const authResult = await requirePlatformAuth(request, "write:webhooks");
  if ("error" in authResult) return authResult.error;
  const orgId = authResult.auth.organizationId;
  if (!orgId) return NextResponse.json({ error: "organizationId required" }, { status: 400 });

  const limited = !(await apiService.checkRateLimit(authResult.auth.keyPrefix ?? "anon", orgId));
  if (limited) return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });

  return withPlatformLogging(request, authResult.auth, async () => {
    const body = await request.json();
    if (body.action === "replay" && body.deliveryId) {
      const result = await eventService.replayDelivery(body.deliveryId);
      return NextResponse.json({ data: result });
    }
    const secret = randomBytes(32).toString("hex");
    const webhook = await prisma.organizationWebhook.create({
      data: {
        organizationId: orgId,
        url: body.url,
        events: body.events ?? ["*"],
        secret,
      },
    });
    return NextResponse.json({ data: webhook }, { status: 201 });
  });
}
