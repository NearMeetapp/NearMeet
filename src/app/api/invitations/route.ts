import { NextResponse } from "next/server";

import { getApiSession, unauthorizedResponse } from "@/lib/api/auth-route";
import { inviteMeetingSchema } from "@/lib/validations/meeting.schema";
import { invitationService } from "@/services/invitation.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await getApiSession();
  if (!session) return unauthorizedResponse();

  const meetingId = new URL(request.url).searchParams.get("meetingId");
  if (!meetingId) return NextResponse.json({ error: "meetingId required" }, { status: 400 });

  try {
    const data = await invitationService.listByMeeting(meetingId, session.sub);
    return NextResponse.json({ data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function POST(request: Request) {
  const session = await getApiSession();
  if (!session) return unauthorizedResponse();

  try {
    const body = await request.json();
    const input = inviteMeetingSchema.parse(body);
    const data = await invitationService.createInvites(session.sub, input.meetingId, {
      emails: input.emails,
      walletAddresses: input.walletAddresses,
      message: input.message,
      expiresAt: input.expiresAt,
    });
    return NextResponse.json({ data }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
