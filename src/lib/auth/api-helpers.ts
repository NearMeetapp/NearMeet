import "server-only";

import { cookies } from "next/headers";
import type { NextRequest, NextResponse } from "next/server";

import {
  CSRF_COOKIE_NAME,
  getAccessTokenCookieOptions,
  getClearCookieOptions,
  getCsrfCookieOptions,
  getRefreshTokenCookieOptions,
  JWT_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
} from "@/lib/auth/cookies";

import type { AuthTokensResult } from "@/services/auth.service";

export function getRequestMeta(request: NextRequest) {
  return {
    ipAddress:
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      request.headers.get("x-real-ip") ??
      null,
    userAgent: request.headers.get("user-agent"),
    host: request.headers.get("x-forwarded-host") ?? request.headers.get("host"),
  };
}

export function setAuthCookies(response: NextResponse, tokens: AuthTokensResult): void {
  response.cookies.set(
    JWT_COOKIE_NAME,
    tokens.accessToken,
    getAccessTokenCookieOptions(tokens.expiresAt),
  );
  response.cookies.set(REFRESH_COOKIE_NAME, tokens.refreshToken, getRefreshTokenCookieOptions());
  response.cookies.set(CSRF_COOKIE_NAME, tokens.csrfToken, getCsrfCookieOptions());
}

export function clearAuthCookies(response: NextResponse): void {
  const clear = getClearCookieOptions();
  response.cookies.set(JWT_COOKIE_NAME, "", clear);
  response.cookies.set(REFRESH_COOKIE_NAME, "", clear);
  response.cookies.set(CSRF_COOKIE_NAME, "", { ...clear, httpOnly: false });
}

export async function getRefreshTokenFromCookies(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(REFRESH_COOKIE_NAME)?.value;
}

export async function getAccessTokenFromCookies(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(JWT_COOKIE_NAME)?.value;
}
