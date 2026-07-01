import { NextResponse } from "next/server";

import { getApiSession, unauthorizedResponse } from "@/lib/api/auth-route";
import { calendarService } from "@/services/calendar.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await getApiSession();
  if (!session) return unauthorizedResponse();

  const meetingId = new URL(request.url).searchParams.get("meetingId");
  if (!meetingId) return NextResponse.json({ error: "meetingId required" }, { status: 400 });

  try {
    const { content, filename } = await calendarService.exportIcs(session.sub, meetingId);
    return new NextResponse(content, {
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
