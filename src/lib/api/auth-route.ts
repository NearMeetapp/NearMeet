import "server-only";

import { NextResponse } from "next/server";

import { getAccessTokenFromCookies } from "@/lib/auth/api-helpers";
import { verifyAccessToken } from "@/lib/auth/session";

import type { SessionTokenPayload } from "@/lib/auth/session";

export async function getApiSession(): Promise<SessionTokenPayload | null> {
  const token = await getAccessTokenFromCookies();
  if (!token) return null;
  return verifyAccessToken(token);
}

export function unauthorizedResponse() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}
