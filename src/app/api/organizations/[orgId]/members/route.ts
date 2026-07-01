import { NextResponse } from "next/server";
import type { OrganizationRole } from "@prisma/client";

import { handleEnterpriseError, requireApiUser } from "@/lib/enterprise/api-helpers";
import { organizationService } from "@/services/organization.service";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ orgId: string }> };

export async function GET(request: Request, { params }: Params) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;
  try {
    const { orgId } = await params;
    const page = Number(new URL(request.url).searchParams.get("page") ?? 1);
    const data = await organizationService.listMembers(auth.userId, orgId, page);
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
    const body = (await request.json()) as { email: string; role?: OrganizationRole; workspaceId?: string };
    const data = await organizationService.createInvite(auth.userId, orgId, body);
    return NextResponse.json({ data }, { status: 201 });
  } catch (e) {
    return handleEnterpriseError(e);
  }
}
