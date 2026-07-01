import "server-only";

import type { ResponseCookie } from "next/dist/compiled/@edge-runtime/cookies";

import {
  CSRF_COOKIE_NAME,
  JWT_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
  REFRESH_TOKEN_EXPIRY_DAYS,
} from "./constants";

const isProduction = process.env.NODE_ENV === "production";

function baseCookieOptions(maxAgeSeconds: number): Partial<ResponseCookie> {
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

export function getAccessTokenCookieOptions(expiresAt: Date): Partial<ResponseCookie> {
  const maxAge = Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
  return baseCookieOptions(maxAge);
}

export function getRefreshTokenCookieOptions(): Partial<ResponseCookie> {
  return baseCookieOptions(REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60);
}

export function getCsrfCookieOptions(): Partial<ResponseCookie> {
  return {
    httpOnly: false,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60,
  };
}

export function getClearCookieOptions(): Partial<ResponseCookie> {
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  };
}

export { JWT_COOKIE_NAME, REFRESH_COOKIE_NAME, CSRF_COOKIE_NAME };
