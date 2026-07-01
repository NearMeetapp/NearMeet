import { NextResponse } from "next/server";

import { getApiSession, unauthorizedResponse } from "@/lib/api/auth-route";
import { meetingService } from "@/services/meeting.service";
import { generateIcsContent, generateIcsFilename } from "@/utils/ics-generator";

export const dynamic = "force-dynamic";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: RouteParams) {
  const session = await getApiSession();
  if (!session) return unauthorizedResponse();

  const { id } = await params;
  const meeting = await meetingService.findById(session.sub, id);
  if (!meeting) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const content = generateIcsContent(meeting);
  const filename = generateIcsFilename(meeting);

  return new NextResponse(content, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
