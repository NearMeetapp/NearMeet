function stripTrailingSlash(url: string): string {
  return url.replace(/\/$/, "");
}

function normalizeOrigin(value: string): string {
  const trimmed = stripTrailingSlash(value.trim());
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function isLocalhostOrigin(origin: string): boolean {
  try {
    const { hostname } = new URL(origin);
    return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
  } catch {
    return origin.includes("localhost") || origin.includes("127.0.0.1");
  }
}

/** Configured app URL from env (Vercel + NEXT_PUBLIC_APP_URL). */
export function getConfiguredAppBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL;
  if (configured) {
    return normalizeOrigin(configured);
  }

  if (process.env.VERCEL_ENV === "production" && process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return normalizeOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL);
  }

  const vercelUrl = process.env.VERCEL_URL;
  if (vercelUrl) {
    return `https://${vercelUrl}`;
  }

  return "https://nearmeet.live";
}

export function getAppBaseUrl(): string {
  return getConfiguredAppBaseUrl();
}

/** Replace only the origin — keeps path/query/hash (e.g. /meeting/CODE). */
export function rewriteUrlOrigin(url: string, baseUrl: string): string {
  try {
    const parsed = new URL(url);
    const base = new URL(normalizeOrigin(baseUrl));
    return `${base.origin}${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return url;
  }
}
