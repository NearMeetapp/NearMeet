import { NextResponse } from "next/server";

import { getApiSession, unauthorizedResponse } from "@/lib/api/auth-route";
import { withResolvedMeetingUrls } from "@/lib/api/meeting-response";
import { meetingService } from "@/services/meeting.service";
import { buildQrCodeUrl } from "@/utils/meeting-url";

export const dynamic = "force-dynamic";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  const session = await getApiSession();
  if (!session) return unauthorizedResponse();

  const { id } = await params;
  const meeting = await meetingService.findById(session.sub, id);
  if (!meeting) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const resolved = withResolvedMeetingUrls(meeting, request);
  const { searchParams } = new URL(request.url);
  const size = Number(searchParams.get("size") ?? 256);
  const targetUrl = resolved.vanityUrl ?? resolved.meetingUrl;

  return NextResponse.json({
    data: {
      qrUrl: buildQrCodeUrl(targetUrl, size),
      targetUrl,
      meetingCode: meeting.code,
    },
  });
}
