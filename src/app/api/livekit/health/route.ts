import { NextResponse } from "next/server";

import { liveKitErrorResponse, requireLiveKitSession } from "@/lib/api/livekit-route";
import { livekitService } from "@/services/livekit.service";
import { livekitDefaults } from "@/lib/livekit/config";
import { cacheGet, cacheSet, livekitCacheKeys } from "@/lib/livekit/cache";
import type { LiveKitHealthStatus } from "@/types/livekit.types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { session, response } = await requireLiveKitSession();
    if (response || !session) return response ?? NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const cached = cacheGet<LiveKitHealthStatus>(livekitCacheKeys.health());
    if (cached) return NextResponse.json({ data: cached });

    const health = await livekitService.getHealth();
    cacheSet(livekitCacheKeys.health(), health, livekitDefaults.healthCacheTtlMs);
    return NextResponse.json({ data: health });
  } catch (error) {
    return liveKitErrorResponse(error);
  }
}
