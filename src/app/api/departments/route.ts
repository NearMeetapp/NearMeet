import { NextResponse } from "next/server";

import { handleEnterpriseError, requireApiUser, resolveOrganizationId } from "@/lib/enterprise/api-helpers";
import { departmentService } from "@/services/department.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;
  try {
    const orgId = await resolveOrganizationId(request);
    if (!orgId) return NextResponse.json({ error: "organizationId required" }, { status: 400 });
    const data = await departmentService.list(auth.userId, orgId);
    return NextResponse.json({ data });
  } catch (e) {
    return handleEnterpriseError(e);
  }
}

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;
  try {
    const orgId = await resolveOrganizationId(request);
    if (!orgId) return NextResponse.json({ error: "organizationId required" }, { status: 400 });
    const body = (await request.json()) as { name: string; slug?: string; description?: string; parentId?: string };
    const data = await departmentService.create(auth.userId, orgId, body);
    return NextResponse.json({ data }, { status: 201 });
  } catch (e) {
    return handleEnterpriseError(e);
  }
}
