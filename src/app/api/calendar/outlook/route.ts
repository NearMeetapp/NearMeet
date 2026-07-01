import { NextResponse } from "next/server";

import { getApiSession, unauthorizedResponse } from "@/lib/api/auth-route";
import { calendarService } from "@/services/calendar.service";
import { meetingService } from "@/services/meeting.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await getApiSession();
  if (!session) return unauthorizedResponse();

  const meetingId = new URL(request.url).searchParams.get("meetingId");
  if (!meetingId) return NextResponse.json({ error: "meetingId required" }, { status: 400 });

  try {
    const meeting = await meetingService.findById(session.sub, meetingId);
    if (!meeting) return NextResponse.json({ error: "Meeting not found" }, { status: 404 });
    await calendarService.recordExport(session.sub, meetingId, "OUTLOOK");
    return NextResponse.json({ url: calendarService.getOutlookLink(meeting) });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
