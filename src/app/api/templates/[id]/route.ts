import { NextResponse } from "next/server";

import { getApiSession, unauthorizedResponse } from "@/lib/api/auth-route";
import { meetingTemplateSchema } from "@/lib/validations/meeting.schema";
import { templateService } from "@/services/template.service";

export const dynamic = "force-dynamic";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: RouteParams) {
  const session = await getApiSession();
  if (!session) return unauthorizedResponse();
  const { id } = await params;
  const data = await templateService.getById(session.sub, id);
  if (!data) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ data });
}

export async function PATCH(request: Request, { params }: RouteParams) {
  const session = await getApiSession();
  if (!session) return unauthorizedResponse();
  const { id } = await params;
  try {
    const body = await request.json();
    const input = meetingTemplateSchema.partial().parse(body);
    const data = await templateService.update(session.sub, id, input);
    return NextResponse.json({ data });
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
    await templateService.delete(session.sub, id);
    return NextResponse.json({ data: { success: true } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
