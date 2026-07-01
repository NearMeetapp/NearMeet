import { NextResponse } from "next/server";

import {
  liveKitErrorResponse,
  liveKitRateLimit,
  requireLiveKitSession,
} from "@/lib/api/livekit-route";
import {
  liveKitMuteParticipantSchema,
  liveKitParticipantActionSchema,
  liveKitPromoteParticipantSchema,
  liveKitRoomQuerySchema,
} from "@/lib/validations/livekit.schema";
import { livekitService } from "@/services/livekit.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { session, response } = await requireLiveKitSession();
    if (response || !session) return response ?? NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const meetingId = new URL(request.url).searchParams.get("meetingId");
    const input = liveKitRoomQuerySchema.parse({ meetingId });
    liveKitRateLimit(session.sub, "participants");
    const participants = await livekitService.listParticipants(session.sub, input.meetingId);
    return NextResponse.json({ data: participants });
  } catch (error) {
    return liveKitErrorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const { session, response } = await requireLiveKitSession();
    if (response || !session) return response ?? NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    liveKitRateLimit(session.sub, "participants");
    const body = await request.json();
    const action = body.action as string;

    if (action === "mute") {
      const input = liveKitMuteParticipantSchema.parse(body);
      await livekitService.muteParticipant(
        session.sub,
        input.meetingId,
        input.identity,
        input.trackSid,
        input.muted,
      );
      return NextResponse.json({ success: true });
    }

    if (action === "remove") {
      const input = liveKitParticipantActionSchema.parse(body);
      await livekitService.removeParticipant(session.sub, input.meetingId, input.identity);
      return NextResponse.json({ success: true });
    }

    if (action === "promote") {
      const input = liveKitPromoteParticipantSchema.parse(body);
      const participant = await livekitService.promoteParticipant(
        session.sub,
        input.meetingId,
        input.identity,
        input.role,
      );
      return NextResponse.json({ data: participant });
    }

    if (action === "demote") {
      const input = liveKitParticipantActionSchema.parse(body);
      const participant = await livekitService.demoteParticipant(
        session.sub,
        input.meetingId,
        input.identity,
      );
      return NextResponse.json({ data: participant });
    }

    if (action === "transfer_host") {
      const input = liveKitParticipantActionSchema.parse(body);
      await livekitService.transferHost(session.sub, input.meetingId, input.identity);
      return NextResponse.json({ success: true });
    }

    if (action === "admit") {
      const input = liveKitParticipantActionSchema.parse(body);
      const participant = await livekitService.admitParticipant(
        session.sub,
        input.meetingId,
        input.identity,
      );
      return NextResponse.json({ data: participant });
    }

    return NextResponse.json({ error: "Unknown participant action" }, { status: 400 });
  } catch (error) {
    return liveKitErrorResponse(error);
  }
}
