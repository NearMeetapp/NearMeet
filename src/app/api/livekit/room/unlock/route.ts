import { NextResponse } from "next/server";

import {
  liveKitErrorResponse,
  liveKitRateLimit,
  requireLiveKitSession,
} from "@/lib/api/livekit-route";
import { liveKitRoomQuerySchema } from "@/lib/validations/livekit.schema";
import { livekitService } from "@/services/livekit.service";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const { session, response } = await requireLiveKitSession();
    if (response || !session) return response ?? NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    liveKitRateLimit(session.sub, "roomMutate");
    const body = await request.json();
    const { meetingId } = liveKitRoomQuerySchema.parse(body);
    const room = await livekitService.unlockRoom(session.sub, meetingId);
    return NextResponse.json({ data: room });
  } catch (error) {
    return liveKitErrorResponse(error);
  }
}
