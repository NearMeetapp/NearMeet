import { NextResponse } from "next/server";

import { verifyMeeting } from "@/actions/near.actions";
import { getApiSession } from "@/lib/api/auth-route";
import { verifyMeetingSchema } from "@/lib/validations/near.schema";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await getApiSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const input = verifyMeetingSchema.parse({
      meetingId: searchParams.get("meetingId"),
    });
    const result = await verifyMeeting(input);
    return NextResponse.json({ data: result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Verification failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function POST(request: Request) {
  const session = await getApiSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const input = verifyMeetingSchema.parse(body);
    const result = await verifyMeeting(input);
    return NextResponse.json({ data: result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Verification failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
