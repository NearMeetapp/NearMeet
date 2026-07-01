import { NextResponse } from "next/server";

import { getKnowledgeTimelineAction, listKnowledgeSourcesAction } from "@/actions/copilot.actions";
import { indexMeetingSchema } from "@/lib/validations/copilot.schema";
import { handleEnterpriseError, requireApiUser, resolveOrganizationId } from "@/lib/enterprise/api-helpers";
import { knowledgeService } from "@/services/knowledge.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;
  try {
    const orgId = await resolveOrganizationId(request);
    if (!orgId) return NextResponse.json({ error: "organizationId required" }, { status: 400 });
    const view = new URL(request.url).searchParams.get("view");
    if (view === "timeline") {
      const result = await getKnowledgeTimelineAction(orgId);
      return NextResponse.json({ data: result.timeline });
    }
    const result = await listKnowledgeSourcesAction(orgId);
    return NextResponse.json({ data: result.sources });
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
    const input = indexMeetingSchema.parse({ ...body, organizationId: orgId });
    const result = await knowledgeService.indexMeeting(auth.userId, orgId, input.meetingId);
    return NextResponse.json({ data: result });
  } catch (e) {
    return handleEnterpriseError(e);
  }
}
