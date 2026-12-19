/**
 * Next.js Edge Middleware — JWT session verification and route protection.
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose/jwt/verify";

import { JWT_COOKIE_NAME } from "@/lib/auth/constants";

const protectedRoutes = [
  "/dashboard",
  "/create-meeting",
  "/join-meeting",
  "/history",
  "/profile",
  "/settings",
];

const authRoutes = ["/auth/loading", "/auth/error", "/auth/success"];

async function isValidSession(token: string): Promise<boolean> {
  if (!process.env.JWT_SECRET) return false;

  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret, { algorithms: ["HS256"] });
    return payload.type === "access";
  } catch {
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionToken = request.cookies.get(JWT_COOKIE_NAME)?.value;

  const isProtected = protectedRoutes.some((route) => pathname.startsWith(route));
  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));

  if (isProtected) {
    if (!sessionToken || !(await isValidSession(sessionToken))) {
      const url = request.nextUrl.clone();
      url.pathname = "/auth/loading";
      url.searchParams.set("redirect", pathname);
      return NextResponse.redirect(url);
    }
  }

  if (isAuthRoute && sessionToken && (await isValidSession(sessionToken))) {
    const redirectParam = request.nextUrl.searchParams.get("redirect") ?? "/dashboard";
    const safeRedirect = protectedRoutes.some((route) => redirectParam.startsWith(route))
      ? redirectParam
      : "/dashboard";
    const url = request.nextUrl.clone();
    url.pathname = safeRedirect.startsWith("/") ? safeRedirect : "/dashboard";
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (
    pathname.startsWith("/api/auth/") &&
    ["POST", "PUT", "PATCH", "DELETE"].includes(request.method)
  ) {
    const origin = request.headers.get("origin");
    const host = request.headers.get("host");

    if (origin && host && !origin.includes(host)) {
      return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
    }
  }

  const requestId = request.headers.get("x-request-id") ?? crypto.randomUUID();
  const response = NextResponse.next();
  response.headers.set("x-request-id", requestId);
  return response;
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/create-meeting/:path*",
    "/join-meeting/:path*",
    "/history/:path*",
    "/profile/:path*",
    "/settings/:path*",
    "/auth/:path*",
    "/api/auth/:path*",
  ],
};
