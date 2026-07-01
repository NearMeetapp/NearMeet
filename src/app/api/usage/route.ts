import { NextResponse } from "next/server";

import { getUsageAction } from "@/actions/saas.actions";
import { handleEnterpriseError, requireApiUser, resolveOrganizationId } from "@/lib/enterprise/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;
  try {
    const orgId = await resolveOrganizationId(request);
    if (!orgId) return NextResponse.json({ error: "organizationId required" }, { status: 400 });
    const result = await getUsageAction(orgId);
    return NextResponse.json({ data: result.usage });
  } catch (e) {
    return handleEnterpriseError(e);
  }
}
