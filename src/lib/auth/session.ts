import "server-only";

import { randomBytes } from "crypto";

import { SignJWT, jwtVerify } from "jose";

import { env } from "@/config/env";
import { hashString } from "@/utils/crypto";

import type { AuthSession } from "@/types/auth.types";

import { getJwtSecret } from "./jwt-secret";
import { parseExpiryMs } from "./session-utils";

const JWT_SECRET = new TextEncoder().encode(getJwtSecret());

export interface SessionTokenPayload {
  sub: string;
  sessionId: string;
  walletAddress: string;
  displayName: string | null;
  profileImage: string | null;
  network: string;
  type: "access";
}

function parseExpiryMsLocal(expiry: string | undefined): number {
  return parseExpiryMs(expiry ?? "7d");
}

export async function createAccessToken(
  payload: Omit<SessionTokenPayload, "type">,
): Promise<{ token: string; expiresAt: Date; tokenHash: string }> {
  const expiresAt = new Date(Date.now() + parseExpiryMsLocal(env.JWT_EXPIRES_IN));

  const token = await new SignJWT({
    ...payload,
    type: "access",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .setJti(payload.sessionId)
    .sign(JWT_SECRET);

  const tokenHash = await hashString(token);

  return { token, expiresAt, tokenHash };
}

export async function verifyAccessToken(token: string): Promise<SessionTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET, {
      algorithms: ["HS256"],
    });

    if (payload.type !== "access" || typeof payload.sub !== "string") {
      return null;
    }

    return {
      sub: payload.sub,
      sessionId: String(payload.sessionId ?? payload.jti ?? ""),
      walletAddress: String(payload.walletAddress ?? ""),
      displayName: payload.displayName ? String(payload.displayName) : null,
      profileImage: payload.profileImage ? String(payload.profileImage) : null,
      network: String(payload.network ?? "mainnet"),
      type: "access",
    };
  } catch {
    return null;
  }
}

export function generateRefreshToken(): string {
  return randomBytes(48).toString("hex");
}

export async function hashToken(token: string): Promise<string> {
  return hashString(token);
}

export function toAuthSession(payload: SessionTokenPayload, iat: number, exp: number): AuthSession {
  return {
    userId: payload.sub,
    walletAddress: payload.walletAddress,
    displayName: payload.displayName,
    profileImage: payload.profileImage,
    network: payload.network,
    sessionId: payload.sessionId,
    iat,
    exp,
  };
}

export { parseExpiryMs } from "./session-utils";

export function getRefreshTokenExpiry(): Date {
  const days = 30;
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}
