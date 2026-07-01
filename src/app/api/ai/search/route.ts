import { NextResponse } from "next/server";

import { searchMeeting } from "@/actions/ai.actions";
import { getApiSession } from "@/lib/api/auth-route";
import { searchMeetingSchema } from "@/lib/validations/ai.schema";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  try {
    const input = searchMeetingSchema.parse({
      query: searchParams.get("q") ?? searchParams.get("query"),
      meetingId: searchParams.get("meetingId") ?? undefined,
    });
    const result = await searchMeeting(input);
    return NextResponse.json({ data: result.results });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Search failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function POST(request: Request) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const input = searchMeetingSchema.parse(body);
    const result = await searchMeeting(input);
    return NextResponse.json({ data: result.results });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Search failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
