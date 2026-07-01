import { NextResponse } from "next/server";

import { handleEnterpriseError, requireApiUser, resolveOrganizationId } from "@/lib/enterprise/api-helpers";
import { developerService } from "@/services/developer.service";
import { sdkService } from "@/services/api.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;
  try {
    const orgId = await resolveOrganizationId(request);
    if (!orgId) return NextResponse.json({ error: "organizationId required" }, { status: 400 });
    const view = new URL(request.url).searchParams.get("view");
    if (view === "sdk") {
      return NextResponse.json({ data: sdkService.getClientInfo() });
    }
    const usage = await developerService.getUsage(auth.userId, orgId);
    return NextResponse.json({ data: usage });
  } catch (e) {
    return handleEnterpriseError(e);
  }
}
