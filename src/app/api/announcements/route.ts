import { NextResponse } from "next/server";

import { handleEnterpriseError, requireApiUser, resolveOrganizationId } from "@/lib/enterprise/api-helpers";
import { announcementService } from "@/services/feature-flags.service";
import { auditService } from "@/services/audit.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;
  try {
    const orgId = await resolveOrganizationId(request);
    if (!orgId) return NextResponse.json({ error: "organizationId required" }, { status: 400 });
    const url = new URL(request.url);
    if (url.pathname.endsWith("/audit") || url.searchParams.get("type") === "audit") {
      const page = Number(url.searchParams.get("page") ?? 1);
      const data = await auditService.list(orgId, page);
      return NextResponse.json({ data });
    }
    const data = await announcementService.list(auth.userId, orgId);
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
    const body = (await request.json()) as { title: string; body: string; isPinned?: boolean };
    const data = await announcementService.create(auth.userId, orgId, body);
    return NextResponse.json({ data }, { status: 201 });
  } catch (e) {
    return handleEnterpriseError(e);
  }
}
