import { NextResponse } from "next/server";

import { getApiSession, unauthorizedResponse } from "@/lib/api/auth-route";
import { withResolvedMeetingUrls } from "@/lib/api/meeting-response";
import { updateMeetingSchema } from "@/lib/validations/meeting.schema";
import { meetingService } from "@/services/meeting.service";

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
  return NextResponse.json({ data: withResolvedMeetingUrls(meeting, request) });
}

export async function PATCH(request: Request, { params }: RouteParams) {
  const session = await getApiSession();
  if (!session) return unauthorizedResponse();

  const { id } = await params;
  try {
    const body = await request.json();
    const input = updateMeetingSchema.parse(body);
    const meeting = await meetingService.update(session.sub, id, input);
    return NextResponse.json({ data: withResolvedMeetingUrls(meeting, request) });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  const session = await getApiSession();
  if (!session) return unauthorizedResponse();

  const { id } = await params;
  try {
    await meetingService.softDelete(session.sub, id);
    return NextResponse.json({ data: { success: true } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
