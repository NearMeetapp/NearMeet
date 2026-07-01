import { NextResponse } from "next/server";

import { getApiSession, unauthorizedResponse } from "@/lib/api/auth-route";
import { bulkMeetingActionSchema } from "@/lib/validations/meeting.schema";
import { meetingService } from "@/services/meeting.service";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const session = await getApiSession();
  if (!session) return unauthorizedResponse();

  try {
    const body = await request.json();
    const input = bulkMeetingActionSchema.parse(body);
    const count = await meetingService.bulkAction(session.sub, input);
    return NextResponse.json({ data: { count } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
