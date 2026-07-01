import { monitoringService } from "@/services/monitoring.service";

import { withPlatformOps } from "@/lib/platform/ops-guard";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const region = new URL(request.url).searchParams.get("region");
  return withPlatformOps(async () => monitoringService.getHealth(region));
}
