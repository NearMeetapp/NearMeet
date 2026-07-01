import { NextResponse } from "next/server";

import { upgradeSubscriptionAction, cancelSubscriptionAction } from "@/actions/saas.actions";
import { handleEnterpriseError, requireApiUser, resolveOrganizationId } from "@/lib/enterprise/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;
  try {
    const orgId = await resolveOrganizationId(request);
    if (!orgId) return NextResponse.json({ error: "organizationId required" }, { status: 400 });
    const result = await import("@/actions/saas.actions").then((m) => m.getSubscriptionAction(orgId));
    return NextResponse.json({ data: result.subscription });
  } catch (e) {
    return handleEnterpriseError(e);
  }
}

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;
  try {
    const body = await request.json();
    const orgId = await resolveOrganizationId(request, body.organizationId);
    if (body.action === "cancel") {
      const result = await cancelSubscriptionAction({ ...body, organizationId: orgId });
      return NextResponse.json({ data: result });
    }
    const result = await upgradeSubscriptionAction({ ...body, organizationId: orgId });
    return NextResponse.json({ data: result });
  } catch (e) {
    return handleEnterpriseError(e);
  }
}
