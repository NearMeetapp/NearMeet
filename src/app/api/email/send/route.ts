import { NextResponse } from "next/server";

import { getApiSession, unauthorizedResponse } from "@/lib/api/auth-route";
import { sendEmailSchema } from "@/lib/validations/communication.schema";
import { meetingService } from "@/services/meeting.service";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const session = await getApiSession();
  if (!session) return unauthorizedResponse();

  try {
    const body = await request.json();
    const input = sendEmailSchema.parse(body);
    const meeting = await meetingService.findById(session.sub, input.meetingId);
    if (!meeting) return NextResponse.json({ error: "Meeting not found" }, { status: 404 });

    const { invitationService } = await import("@/services/invitation.service");
    const data = await invitationService.createInvites(session.sub, input.meetingId, {
      emails: input.emails,
      message: input.message,
    });

    return NextResponse.json({ data }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
