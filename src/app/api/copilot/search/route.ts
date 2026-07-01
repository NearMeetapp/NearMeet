import { NextResponse } from "next/server";

import { knowledgeSearchAction } from "@/actions/copilot.actions";
import { handleEnterpriseError, requireApiUser, resolveOrganizationId } from "@/lib/enterprise/api-helpers";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;
  try {
    const body = await request.json();
    const orgId = await resolveOrganizationId(request, body.organizationId);
    if (!orgId) return NextResponse.json({ error: "organizationId required" }, { status: 400 });
    const result = await knowledgeSearchAction({ ...body, organizationId: orgId });
    return NextResponse.json({ data: result });
  } catch (e) {
    return handleEnterpriseError(e);
  }
}
