import { NextResponse } from "next/server";

import {
  liveKitErrorResponse,
  liveKitRateLimit,
  requireLiveKitSession,
} from "@/lib/api/livekit-route";
import {
  createLiveKitRoomSchema,
  liveKitRoomQuerySchema,
  liveKitUpdateRoomSchema,
} from "@/lib/validations/livekit.schema";
import { livekitService } from "@/services/livekit.service";
import { updateLiveKitRoomMetadata } from "@/lib/livekit/rooms";
import { buildRoomName } from "@/lib/livekit/utils";
import { prisma } from "@/lib/db";
import type { LiveKitRoomMetadata } from "@/types/livekit.types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { session, response } = await requireLiveKitSession();
    if (response || !session) return response ?? NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const meetingId = new URL(request.url).searchParams.get("meetingId");
    const input = liveKitRoomQuerySchema.parse({ meetingId });
    liveKitRateLimit(session.sub, "participants");
    const room = await livekitService.getRoom(session.sub, input.meetingId);
    return NextResponse.json({ data: room });
  } catch (error) {
    return liveKitErrorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const { session, response } = await requireLiveKitSession();
    if (response || !session) return response ?? NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    liveKitRateLimit(session.sub, "roomCreate");
    const body = await request.json();
    const input = createLiveKitRoomSchema.parse(body);
    const room = await livekitService.createRoom(session.sub, input);
    return NextResponse.json({ data: room }, { status: 201 });
  } catch (error) {
    return liveKitErrorResponse(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const { session, response } = await requireLiveKitSession();
    if (response || !session) return response ?? NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    liveKitRateLimit(session.sub, "roomMutate");
    const body = await request.json();
    const input = liveKitUpdateRoomSchema.parse(body);

    const meeting = await prisma.meeting.findFirstOrThrow({
      where: { id: input.meetingId, deletedAt: null },
    });
    const roomInfo = await livekitService.getRoom(session.sub, input.meetingId);
    const metadata: LiveKitRoomMetadata = {
      ...(roomInfo?.metadata ?? {
        meetingId: meeting.id,
        hostWallet: "",
        meetingType: meeting.type,
        visibility: meeting.visibility,
        createdBy: session.sub,
      }),
      ...(input.metadata as Partial<LiveKitRoomMetadata> | undefined),
    };

    const room = await updateLiveKitRoomMetadata(
      input.meetingId,
      buildRoomName(meeting.code),
      metadata,
    );

    if (input.maxParticipants) {
      await prisma.meeting.update({
        where: { id: meeting.id },
        data: { maxParticipants: input.maxParticipants },
      });
    }

    return NextResponse.json({ data: room });
  } catch (error) {
    return liveKitErrorResponse(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const { session, response } = await requireLiveKitSession();
    if (response || !session) return response ?? NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    liveKitRateLimit(session.sub, "roomMutate");
    const meetingId = new URL(request.url).searchParams.get("meetingId");
    const input = liveKitRoomQuerySchema.parse({ meetingId });
    await livekitService.deleteRoom(session.sub, input.meetingId);
    return NextResponse.json({ success: true });
  } catch (error) {
    return liveKitErrorResponse(error);
  }
}
