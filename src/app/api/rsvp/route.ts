import { NextResponse } from "next/server";

import { getApiSession } from "@/lib/api/auth-route";
import { rsvpTokenSchema } from "@/lib/validations/communication.schema";
import { rsvpService } from "@/services/rsvp.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token");
  const meetingId = searchParams.get("meetingId");

  if (token) {
    try {
      const input = rsvpTokenSchema.parse({
        token,
        response: searchParams.get("response"),
      });
      await rsvpService.respondByToken(input.token, input.response, session?.sub);
      const redirect = `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/join-meeting?invite=${input.token}&rsvp=${input.response}`;
      return NextResponse.redirect(redirect);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Invalid RSVP";
      return NextResponse.json({ error: message }, { status: 400 });
    }
  }

  if (meetingId) {
    try {
      const data = await rsvpService.listByMeeting(meetingId, session.sub);
      return NextResponse.json({ data });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed";
      return NextResponse.json({ error: message }, { status: 400 });
    }
  }

  return NextResponse.json({ error: "token or meetingId required" }, { status: 400 });
}

export async function POST(request: Request) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const { rsvpUpdateSchema } = await import("@/lib/validations/communication.schema");
    const input = rsvpUpdateSchema.parse(body);
    const rsvp = await rsvpService.updateRsvp(session.sub, input.invitationId, input.status);
    return NextResponse.json({ data: rsvp });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
