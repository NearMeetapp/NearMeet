import { NextResponse } from "next/server";

import { handleEnterpriseError, requireApiUser } from "@/lib/enterprise/api-helpers";
import { organizationService } from "@/services/organization.service";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;
  try {
    const data = await organizationService.listForUser(auth.userId);
    return NextResponse.json({ data });
  } catch (e) {
    return handleEnterpriseError(e);
  }
}

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;
  try {
    const body = (await request.json()) as { name: string; slug?: string };
    const org = await organizationService.create(auth.userId, body);
    return NextResponse.json({ data: org }, { status: 201 });
  } catch (e) {
    return handleEnterpriseError(e);
  }
}
