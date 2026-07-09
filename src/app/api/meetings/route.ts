import { NextResponse } from "next/server";

import { getApiSession, unauthorizedResponse } from "@/lib/api/auth-route";
import { withResolvedMeetingListUrls, withResolvedMeetingUrls } from "@/lib/api/meeting-response";
import { createMeetingSchema } from "@/lib/validations/meeting.schema";
import { meetingService } from "@/services/meeting.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await getApiSession();
  if (!session) return unauthorizedResponse();

  const { searchParams } = new URL(request.url);
  const filter = searchParams.get("filter") as Parameters<typeof meetingService.list>[1];
  const code = searchParams.get("code");

  if (code) {
    const meeting = await meetingService.findByCode(code, session.sub);
    if (!meeting) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ data: withResolvedMeetingUrls(meeting, request) });
  }

  const vanity = searchParams.get("vanity");
  if (vanity) {
    const meeting = await meetingService.findByVanitySlug(vanity, session.sub);
    if (!meeting) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ data: withResolvedMeetingUrls(meeting, request) });
  }

  const data = await meetingService.list(session.sub, filter ?? "all");
  return NextResponse.json({ data: withResolvedMeetingListUrls(data, request) });
}

export async function POST(request: Request) {
  const session = await getApiSession();
  if (!session) return unauthorizedResponse();

  try {
    const body = await request.json();
    const input = createMeetingSchema.parse(body);
    const meeting = await meetingService.create(session.sub, input);
    return NextResponse.json({ data: withResolvedMeetingUrls(meeting, request) }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
