import { NextResponse } from "next/server";

import { executePromptAction } from "@/actions/copilot.actions";
import { handleEnterpriseError, requireApiUser, resolveOrganizationId } from "@/lib/enterprise/api-helpers";
import { entityService } from "@/services/graph.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;
  try {
    const orgId = await resolveOrganizationId(request);
    if (!orgId) return NextResponse.json({ error: "organizationId required" }, { status: 400 });
    const meetingId = new URL(request.url).searchParams.get("meetingId");
    if (meetingId) {
      const result = await entityService.extractFromMeeting(auth.userId, orgId, meetingId);
      return NextResponse.json({ data: result });
    }
    return NextResponse.json({ data: { message: "Provide meetingId to extract entities" } });
  } catch (e) {
    return handleEnterpriseError(e);
  }
}

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;
  try {
    const body = await request.json();
    const orgId = await resolveOrganizationId(request, body.organizationId);
    if (!orgId) return NextResponse.json({ error: "organizationId required" }, { status: 400 });
    const result = await executePromptAction({ ...body, organizationId: orgId });
    return NextResponse.json({ data: result });
  } catch (e) {
    return handleEnterpriseError(e);
  }
}
