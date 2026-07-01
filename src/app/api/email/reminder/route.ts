import { NextResponse } from "next/server";

import { getApiSession, unauthorizedResponse } from "@/lib/api/auth-route";
import { sendReminderSchema } from "@/lib/validations/communication.schema";
import { emailService } from "@/services/email.service";
import { meetingService } from "@/services/meeting.service";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const session = await getApiSession();
  if (!session) return unauthorizedResponse();

  try {
    const body = await request.json();
    const input = sendReminderSchema.parse(body);
    const meeting = await meetingService.findById(session.sub, input.meetingId);
    if (!meeting) return NextResponse.json({ error: "Meeting not found" }, { status: 404 });

    for (const email of input.emails) {
      await emailService.sendMeetingReminder(session.sub, meeting, email);
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
