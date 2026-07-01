import { NextResponse } from "next/server";

import { handleEnterpriseError, requireApiUser, resolveOrganizationId } from "@/lib/enterprise/api-helpers";
import { apiService } from "@/services/api.service";
import { eventService } from "@/services/event.service";
import { webhookService } from "@/services/api-token.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;
  try {
    const orgId = await resolveOrganizationId(request);
    if (!orgId) return NextResponse.json({ error: "organizationId required" }, { status: 400 });
    const view = new URL(request.url).searchParams.get("view");
    if (view === "events") {
      const data = await eventService.list(orgId);
      return NextResponse.json({ data });
    }
    if (view === "requests") {
      const data = await apiService.listRequests(orgId);
      return NextResponse.json({ data });
    }
    const data = await webhookService.list(auth.userId, orgId);
    return NextResponse.json({ data });
  } catch (e) {
    return handleEnterpriseError(e);
  }
}
