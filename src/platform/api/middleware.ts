import "server-only";

import { NextResponse } from "next/server";

import { authenticateApiKey, hasScope } from "@/platform/api/auth";
import { apiService } from "@/services/api.service";
import type { PlatformAuthContext } from "@/types/platform.types";

export async function requirePlatformAuth(
  request: Request,
  requiredScope?: string,
): Promise<{ auth: PlatformAuthContext } | { error: NextResponse }> {
  const auth = await authenticateApiKey(request.headers.get("authorization"));
  if (!auth) {
    return {
      error: NextResponse.json({ error: "Unauthorized", code: "invalid_api_key" }, { status: 401 }),
    };
  }
  if (requiredScope && !hasScope(auth, requiredScope)) {
    return {
      error: NextResponse.json({ error: "Forbidden", code: "insufficient_scope" }, { status: 403 }),
    };
  }
  return { auth };
}

export async function withPlatformLogging(
  request: Request,
  auth: PlatformAuthContext,
  handler: () => Promise<NextResponse>,
) {
  const start = Date.now();
  const url = new URL(request.url);
  let response: NextResponse;
  let statusCode = 500;
  try {
    response = await handler();
    statusCode = response.status;
    return response;
  } catch (e) {
    statusCode = 500;
    response = NextResponse.json(
      { error: e instanceof Error ? e.message : "Internal error" },
      { status: 500 },
    );
    return response;
  } finally {
    const durationMs = Date.now() - start;
    const rateLimited = statusCode === 429;
    await apiService.logRequest({
      organizationId: auth.organizationId,
      method: request.method,
      path: url.pathname,
      statusCode,
      durationMs,
      apiKeyPrefix: auth.keyPrefix,
      rateLimited,
    });
  }
}
