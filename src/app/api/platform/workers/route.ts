import { workerService } from "@/services/worker.service";

import { withPlatformOps } from "@/lib/platform/ops-guard";

export const dynamic = "force-dynamic";

export async function GET() {
  return withPlatformOps(async () => ({
    registered: workerService.listRegistered(),
    workers: await workerService.list(),
  }));
}
