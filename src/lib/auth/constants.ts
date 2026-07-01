export const JWT_COOKIE_NAME = "nearmeet-session";
export const REFRESH_COOKIE_NAME = "nearmeet-refresh";
export const CSRF_COOKIE_NAME = "nearmeet-csrf";

export const NONCE_EXPIRY_MINUTES = 5;
export const REFRESH_TOKEN_EXPIRY_DAYS = 30;

export const AUTH_RATE_LIMITS = {
  nonce: { max: 10, windowMs: 60_000 },
  verify: { max: 5, windowMs: 60_000 },
  refresh: { max: 20, windowMs: 60_000 },
  logout: { max: 10, windowMs: 60_000 },
} as const;
