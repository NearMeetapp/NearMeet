import { NextResponse } from "next/server";
import { authorizeHeader } from "livekit-server-sdk";

import { logLiveKitError } from "@/lib/livekit/audit";
import { processLiveKitWebhook } from "@/lib/livekit/server";
import { withLiveKitRetry } from "@/lib/livekit/utils";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.text();
    const authHeader = request.headers.get("authorization") ?? request.headers.get(authorizeHeader);

    const event = await withLiveKitRetry(() => processLiveKitWebhook(body, authHeader), 3);
    return NextResponse.json({ received: true, event: event.event });
  } catch (error) {
    await logLiveKitError("webhook", error);
    return NextResponse.json({ error: "Webhook verification failed" }, { status: 401 });
  }
}
