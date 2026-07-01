import { NextResponse } from "next/server";

import { getApiSession, unauthorizedResponse } from "@/lib/api/auth-route";
import { meetingTemplateSchema } from "@/lib/validations/meeting.schema";
import { templateService } from "@/services/template.service";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getApiSession();
  if (!session) return unauthorizedResponse();
  const data = await templateService.list(session.sub);
  return NextResponse.json({ data });
}

export async function POST(request: Request) {
  const session = await getApiSession();
  if (!session) return unauthorizedResponse();
  try {
    const body = await request.json();
    const input = meetingTemplateSchema.parse(body);
    const data = await templateService.create(session.sub, input);
    return NextResponse.json({ data }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
