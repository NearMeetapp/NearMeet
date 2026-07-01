import { NextResponse } from "next/server";

import { handleEnterpriseError, requireApiUser } from "@/lib/enterprise/api-helpers";
import { platformAdminService, revenueService } from "@/services/platform-admin.service";

export const dynamic = "force-dynamic";

async function requirePlatformAdminApi(userId: string) {
  await platformAdminService.assertPlatformAdmin(userId);
}

export async function GET(request: Request) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;
  try {
    await requirePlatformAdminApi(auth.userId);
    const view = new URL(request.url).searchParams.get("view");
    if (view === "revenue") {
      const data = await revenueService.getSummary();
      return NextResponse.json({ data });
    }
    if (view === "health") {
      const data = await platformAdminService.getSystemHealth();
      return NextResponse.json({ data });
    }
    if (view === "organizations") {
      const data = await platformAdminService.listOrganizations();
      return NextResponse.json({ data });
    }
    if (view === "subscriptions") {
      const data = await platformAdminService.listSubscriptions();
      return NextResponse.json({ data });
    }
    const data = await platformAdminService.getMetrics();
    return NextResponse.json({ data });
  } catch (e) {
    return handleEnterpriseError(e);
  }
}
