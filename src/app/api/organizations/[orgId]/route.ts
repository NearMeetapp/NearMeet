import { NextResponse } from "next/server";

import { handleEnterpriseError, requireApiUser } from "@/lib/enterprise/api-helpers";
import { organizationService } from "@/services/organization.service";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ orgId: string }> };

export async function GET(_request: Request, { params }: Params) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;
  try {
    const { orgId } = await params;
    const data = await organizationService.getById(auth.userId, orgId);
    return NextResponse.json({ data });
  } catch (e) {
    return handleEnterpriseError(e);
  }
}

export async function POST(request: Request, { params }: Params) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;
  try {
    const { orgId } = await params;
    const body = (await request.json()) as { workspaceId?: string };
    const data = await organizationService.switchOrganization(auth.userId, orgId, body.workspaceId);
    return NextResponse.json({ data });
  } catch (e) {
    return handleEnterpriseError(e);
  }
}
