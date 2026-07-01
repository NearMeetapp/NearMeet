import { maintenanceService } from "@/services/maintenance.service";

import { withPlatformOps } from "@/lib/platform/ops-guard";

export const dynamic = "force-dynamic";

export async function GET() {
  return withPlatformOps(async () => ({
    scheduled: await maintenanceService.list(),
    active: await maintenanceService.getActive(),
  }));
}
