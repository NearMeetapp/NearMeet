import { runtimeConfigService } from "@/services/runtime-config.service";
import { cloudService } from "@/services/cloud.service";

import { withPlatformOps } from "@/lib/platform/ops-guard";

export const dynamic = "force-dynamic";

export async function GET() {
  return withPlatformOps(async () => {
    const [config, flags] = await Promise.all([runtimeConfigService.list(), Promise.resolve(cloudService.getFlags())]);
    return { config, flags };
  });
}
