import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { getRequestMeta, setAuthCookies } from "@/lib/auth/api-helpers";
import { CSRF_COOKIE_NAME } from "@/lib/auth/cookies";
import { getCsrfHeaderName, validateCsrfToken } from "@/lib/auth/csrf";
import { REFRESH_COOKIE_NAME } from "@/lib/auth/constants";
import { authService } from "@/services/auth.service";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const csrfCookie = request.cookies.get(CSRF_COOKIE_NAME)?.value;
    const csrfHeader = request.headers.get(getCsrfHeaderName());

    if (!validateCsrfToken(csrfCookie, csrfHeader)) {
      return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
    }

    const refreshToken = request.cookies.get(REFRESH_COOKIE_NAME)?.value;

    if (!refreshToken) {
      return NextResponse.json({ error: "No refresh token" }, { status: 401 });
    }

    const tokens = await authService.refreshSession(refreshToken, getRequestMeta(request));

    const response = NextResponse.json({
      data: {
        success: true,
        user: tokens.user,
        expiresAt: tokens.expiresAt.toISOString(),
      },
    });

    setAuthCookies(response, tokens);
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Session refresh failed";
    return NextResponse.json({ error: message }, { status: 401 });
  }
}
