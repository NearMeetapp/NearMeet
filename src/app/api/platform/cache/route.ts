import { cacheService } from "@/services/cache.service";

import { withPlatformOps } from "@/lib/platform/ops-guard";

export const dynamic = "force-dynamic";

export async function GET() {
  return withPlatformOps(async () => cacheService.stats());
}
