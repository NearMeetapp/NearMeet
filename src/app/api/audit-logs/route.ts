import { NextResponse } from "next/server";

import { handleEnterpriseError, requireApiUser, resolveOrganizationId } from "@/lib/enterprise/api-helpers";
import { auditService } from "@/services/audit.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;
  try {
    const orgId = await resolveOrganizationId(request);
    if (!orgId) return NextResponse.json({ error: "organizationId required" }, { status: 400 });
    const page = Number(new URL(request.url).searchParams.get("page") ?? 1);
    const category = new URL(request.url).searchParams.get("category") ?? undefined;
    const data = await auditService.list(orgId, page, 50, category ?? undefined);
    return NextResponse.json({ data });
  } catch (e) {
    return handleEnterpriseError(e);
  }
}
