import "server-only";

import { cookies } from "next/headers";

import { JWT_COOKIE_NAME } from "./constants";
import { verifyAccessToken } from "./session";

import type { AuthSession } from "@/types/auth.types";

export async function getServerSession(): Promise<AuthSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(JWT_COOKIE_NAME)?.value;

  if (!token) return null;

  const payload = await verifyAccessToken(token);
  if (!payload) return null;

  return {
    userId: payload.sub,
    walletAddress: payload.walletAddress,
    displayName: payload.displayName,
    profileImage: payload.profileImage,
    network: payload.network,
    sessionId: payload.sessionId,
    iat: 0,
    exp: 0,
  };
}

export async function requireServerSession(): Promise<AuthSession> {
  const session = await getServerSession();
  if (!session) {
    throw new Error("Unauthorized");
  }
  return session;
}
