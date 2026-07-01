import { NextResponse } from "next/server";

import { getApiSession, unauthorizedResponse } from "@/lib/api/auth-route";
import { emailPreferencesSchema } from "@/lib/validations/communication.schema";
import { emailService } from "@/services/email.service";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getApiSession();
  if (!session) return unauthorizedResponse();

  const prefs = await emailService.getPreferences(session.sub);
  return NextResponse.json({ data: prefs });
}

export async function PATCH(request: Request) {
  const session = await getApiSession();
  if (!session) return unauthorizedResponse();

  try {
    const body = await request.json();
    const input = emailPreferencesSchema.parse(body);
    const prefs = await emailService.updatePreferences(session.sub, input);
    return NextResponse.json({ data: prefs });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
