import { regionService } from "@/services/region.service";

import { withPlatformOps } from "@/lib/platform/ops-guard";

export const dynamic = "force-dynamic";

export async function GET() {
  return withPlatformOps(async () => ({
    primary: regionService.getPrimary(),
    regions: await regionService.list(),
  }));
}
