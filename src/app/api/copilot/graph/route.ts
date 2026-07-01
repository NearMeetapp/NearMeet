import { NextResponse } from "next/server";

import { getEntityGraphAction } from "@/actions/copilot.actions";
import { handleEnterpriseError, requireApiUser, resolveOrganizationId } from "@/lib/enterprise/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;
  try {
    const orgId = await resolveOrganizationId(request);
    if (!orgId) return NextResponse.json({ error: "organizationId required" }, { status: 400 });
    const params = new URL(request.url).searchParams;
    const result = await getEntityGraphAction({
      organizationId: orgId,
      entityType: params.get("entityType") ?? undefined,
      entityId: params.get("entityId") ?? undefined,
      limit: params.get("limit") ? Number(params.get("limit")) : 50,
    });
    return NextResponse.json({ data: result.graph });
  } catch (e) {
    return handleEnterpriseError(e);
  }
}
