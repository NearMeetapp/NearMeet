import { NextResponse } from "next/server";

import { createWorkflowAction, runWorkflowAction } from "@/actions/copilot.actions";
import { handleEnterpriseError, requireApiUser, resolveOrganizationId } from "@/lib/enterprise/api-helpers";
import { automationService, workflowService } from "@/services/workflow.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;
  try {
    const orgId = await resolveOrganizationId(request);
    if (!orgId) return NextResponse.json({ error: "organizationId required" }, { status: 400 });
    const view = new URL(request.url).searchParams.get("view");
    if (view === "runs") {
      const runs = await workflowService.listRuns(auth.userId, orgId);
      return NextResponse.json({ data: runs });
    }
    const workflows = await workflowService.list(auth.userId, orgId);
    return NextResponse.json({ data: workflows });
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
    if (body.action === "run") {
      const result = await runWorkflowAction({ ...body, organizationId: orgId });
      return NextResponse.json({ data: result });
    }
    if (body.action === "trigger_post_meeting" && body.meetingId) {
      const run = await automationService.triggerPostMeeting(auth.userId, orgId, body.meetingId);
      return NextResponse.json({ data: { runId: run.id } });
    }
    const result = await createWorkflowAction({ ...body, organizationId: orgId });
    return NextResponse.json({ data: result });
  } catch (e) {
    return handleEnterpriseError(e);
  }
}
