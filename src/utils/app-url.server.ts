import "server-only";

import {
  getConfiguredAppBaseUrl,
  isLocalhostOrigin,
} from "@/utils/app-url";

function getOriginFromRequest(request: Request): string | null {
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ?? "https";

  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }

  try {
    const url = new URL(request.url);
    if (url.host) {
      return `${url.protocol}//${url.host}`;
    }
  } catch {
    // ignore
  }

  return null;
}

/** Best URL for share links — prefers live request host, then production env. */
export function resolveAppBaseUrl(request?: Request): string {
  const configured = getConfiguredAppBaseUrl();

  if (request) {
    const fromRequest = getOriginFromRequest(request);
    if (fromRequest && !isLocalhostOrigin(fromRequest)) {
      return fromRequest;
    }
  }

  if (!isLocalhostOrigin(configured)) {
    return configured;
  }

  if (request) {
    const fromRequest = getOriginFromRequest(request);
    if (fromRequest) {
      return fromRequest;
    }
  }

  return configured;
}
