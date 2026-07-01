import { NextResponse } from "next/server";

import { getApiSession, unauthorizedResponse } from "@/lib/api/auth-route";
import { notificationService } from "@/services/notification.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await getApiSession();
  if (!session) return unauthorizedResponse();

  const { searchParams } = new URL(request.url);
  const unreadOnly = searchParams.get("unread") === "true";
  const data = await notificationService.listByUser(session.sub, unreadOnly);
  return NextResponse.json({ data });
}

export async function PATCH(request: Request) {
  const session = await getApiSession();
  if (!session) return unauthorizedResponse();

  const body = (await request.json()) as { id?: string; action?: string };

  if (body.action === "markAllRead") {
    await notificationService.markAllAsRead(session.sub);
    return NextResponse.json({ data: { success: true } });
  }

  if (body.action === "clearAll") {
    await notificationService.clearAll(session.sub);
    return NextResponse.json({ data: { success: true } });
  }

  if (body.id) {
    await notificationService.markAsRead(body.id, session.sub);
    return NextResponse.json({ data: { success: true } });
  }

  return NextResponse.json({ error: "Invalid request" }, { status: 400 });
}

export async function DELETE(request: Request) {
  const session = await getApiSession();
  if (!session) return unauthorizedResponse();

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await notificationService.remove(id, session.sub);
  return NextResponse.json({ data: { success: true } });
}
