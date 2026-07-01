import { storageService } from "@/services/storage.service";

import { withPlatformOps } from "@/lib/platform/ops-guard";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const bucket = new URL(request.url).searchParams.get("bucket") ?? "nearmeet-default";
  return withPlatformOps(async () => ({
    provider: storageService.provider,
    objects: await storageService.list(bucket),
  }));
}
