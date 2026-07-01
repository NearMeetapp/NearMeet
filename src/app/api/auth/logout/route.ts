import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { clearAuthCookies, getRequestMeta } from "@/lib/auth/api-helpers";
import { CSRF_COOKIE_NAME } from "@/lib/auth/cookies";
import { getCsrfHeaderName, validateCsrfToken } from "@/lib/auth/csrf";
import { JWT_COOKIE_NAME } from "@/lib/auth/constants";
import { verifyAccessToken } from "@/lib/auth/session";
import { authService } from "@/services/auth.service";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const csrfCookie = request.cookies.get(CSRF_COOKIE_NAME)?.value;
    const csrfHeader = request.headers.get(getCsrfHeaderName());

    if (!validateCsrfToken(csrfCookie, csrfHeader)) {
      return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
    }

    const accessToken = request.cookies.get(JWT_COOKIE_NAME)?.value;
    const payload = accessToken ? await verifyAccessToken(accessToken) : null;

    await authService.logout(payload?.sessionId, payload?.sub, getRequestMeta(request));

    const response = NextResponse.json({ data: { success: true } });
    clearAuthCookies(response);
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Logout failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
