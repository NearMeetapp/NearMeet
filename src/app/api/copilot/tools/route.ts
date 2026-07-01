import { NextResponse } from "next/server";

import { COPILOT_TOOLS } from "@/lib/copilot/tools/definitions";
import { handleEnterpriseError, requireApiUser, resolveOrganizationId } from "@/lib/enterprise/api-helpers";
import { requirePermission } from "@/lib/rbac/check";
import { PERMISSIONS } from "@/lib/rbac/permissions";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;
  try {
    const orgId = await resolveOrganizationId(request);
    if (!orgId) return NextResponse.json({ error: "organizationId required" }, { status: 400 });
    await requirePermission(auth.userId, orgId, PERMISSIONS.AI_USE);
    return NextResponse.json({ data: COPILOT_TOOLS });
  } catch (e) {
    return handleEnterpriseError(e);
  }
}
