import { queueService } from "@/services/queue.service";

import { withPlatformOps } from "@/lib/platform/ops-guard";

export const dynamic = "force-dynamic";

export async function GET() {
  return withPlatformOps(async () => ({
    depth: queueService.getDepth(),
    deadLetter: queueService.getDeadLetterCount(),
    recent: await queueService.listRecent(25),
  }));
}
