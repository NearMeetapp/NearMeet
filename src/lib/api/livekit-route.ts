import "server-only";

import { NextResponse } from "next/server";

import { getApiSession, unauthorizedResponse } from "@/lib/api/auth-route";
import { AppError, getErrorMessage, RateLimitError } from "@/utils/errors";
import { checkRateLimit } from "@/utils/rate-limit";
import { LIVEKIT_RATE_LIMITS } from "@/utils/livekit/rate-limits";
import {
  getLiveKitSetupMessage,
  isLiveKitConnectionError,
  isLiveKitMisconfigured,
} from "@/lib/livekit/validate";

export async function requireLiveKitSession() {
  const session = await getApiSession();
  if (!session) return { session: null, response: unauthorizedResponse() };
  return { session, response: null };
}

export function liveKitRateLimit(
  userId: string,
  bucket: keyof typeof LIVEKIT_RATE_LIMITS,
) {
  const { max, windowMs } = LIVEKIT_RATE_LIMITS[bucket];
  const result = checkRateLimit(`livekit:${bucket}:${userId}`, max, windowMs);
  if (!result.allowed) {
    throw new RateLimitError("LiveKit rate limit exceeded");
  }
}

export function liveKitErrorResponse(error: unknown) {
  if (error instanceof AppError) {
    return NextResponse.json(
      { error: error.message, code: error.code },
      { status: error.statusCode },
    );
  }
  if (error instanceof RateLimitError) {
    return NextResponse.json({ error: error.message }, { status: 429 });
  }

  if (isLiveKitMisconfigured() || isLiveKitConnectionError(error)) {
    return NextResponse.json(
      { error: getLiveKitSetupMessage(), code: "LIVEKIT_NOT_CONFIGURED" },
      { status: 503 },
    );
  }

  console.error("[livekit-api]", error);
  return NextResponse.json({ error: getErrorMessage(error) }, { status: 500 });
}
