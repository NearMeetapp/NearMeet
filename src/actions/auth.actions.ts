"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import type { WalletProvider } from "@prisma/client";

import { getRefreshTokenFromCookies } from "@/lib/auth/api-helpers";
import { CSRF_COOKIE_NAME, REFRESH_COOKIE_NAME, JWT_COOKIE_NAME } from "@/lib/auth/constants";
import { getCsrfHeaderName } from "@/lib/auth/csrf";
import { verifyAccessToken } from "@/lib/auth/session";
import { authService } from "@/services/auth.service";
import { mapWalletIdToProvider } from "@/lib/near/wallet-provider-map";

import type { VerifySignatureInput } from "@/types/auth.types";

export async function connectWallet(walletAddress: string, walletId: string) {
  const provider = mapWalletIdToProvider(walletId) as WalletProvider;
  const headerStore = await headers();
  const result = await authService.generateNonce(walletAddress, provider, {
    host: headerStore.get("x-forwarded-host") ?? headerStore.get("host"),
  });
  return {
    nonce: result.nonce,
    message: result.message,
    recipient: result.recipient,
    expiresAt: result.expiresAt.toISOString(),
  };
}

export async function verifyWallet(input: VerifySignatureInput & { provider?: WalletProvider }) {
  const tokens = await authService.verifyWallet({
    walletAddress: input.walletAddress,
    signature: input.signature,
    publicKey: input.publicKey,
    nonce: input.nonce,
    provider: input.provider ?? "MY_NEAR_WALLET",
  });

  const cookieStore = await cookies();
  const expiresAt = tokens.expiresAt;

  cookieStore.set(JWT_COOKIE_NAME, tokens.accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });

  cookieStore.set(REFRESH_COOKIE_NAME, tokens.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 30 * 24 * 60 * 60,
  });

  cookieStore.set(CSRF_COOKIE_NAME, tokens.csrfToken, {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 30 * 24 * 60 * 60,
  });

  return { success: true, user: tokens.user };
}

export async function logout() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(JWT_COOKIE_NAME)?.value;
  const payload = accessToken ? await verifyAccessToken(accessToken) : null;

  await authService.logout(payload?.sessionId, payload?.sub);

  cookieStore.delete(JWT_COOKIE_NAME);
  cookieStore.delete(REFRESH_COOKIE_NAME);
  cookieStore.delete(CSRF_COOKIE_NAME);
}

export async function refreshSession() {
  const refreshToken = await getRefreshTokenFromCookies();
  if (!refreshToken) {
    throw new Error("No refresh token");
  }

  const tokens = await authService.refreshSession(refreshToken);
  const cookieStore = await cookies();

  cookieStore.set(JWT_COOKIE_NAME, tokens.accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: tokens.expiresAt,
  });

  cookieStore.set(REFRESH_COOKIE_NAME, tokens.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 30 * 24 * 60 * 60,
  });

  cookieStore.set(CSRF_COOKIE_NAME, tokens.csrfToken, {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 30 * 24 * 60 * 60,
  });

  return { success: true, user: tokens.user };
}

export async function disconnectWallet() {
  await logout();
  redirect("/auth/loading");
}

export { getCsrfHeaderName };
