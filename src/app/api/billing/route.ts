import { NextResponse } from "next/server";

import { handleEnterpriseError, requireApiUser, resolveOrganizationId } from "@/lib/enterprise/api-helpers";
import { getSubscriptionAction, getUsageAction } from "@/actions/saas.actions";
import { invoiceService } from "@/services/billing.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;
  try {
    const orgId = await resolveOrganizationId(request);
    if (!orgId) return NextResponse.json({ error: "organizationId required" }, { status: 400 });
    const view = new URL(request.url).searchParams.get("view");
    if (view === "usage") {
      const result = await getUsageAction(orgId);
      return NextResponse.json({ data: result.usage });
    }
    if (view === "invoices") {
      const data = await invoiceService.list(auth.userId, orgId);
      return NextResponse.json({ data });
    }
    const result = await getSubscriptionAction(orgId);
    return NextResponse.json({ data: result.subscription });
  } catch (e) {
    return handleEnterpriseError(e);
  }
}
