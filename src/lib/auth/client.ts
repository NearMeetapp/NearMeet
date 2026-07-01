"use client";

import { CSRF_COOKIE_NAME } from "@/lib/auth/constants";
import { getCsrfHeaderName } from "@/lib/auth/csrf";

function getCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match?.[1] ? decodeURIComponent(match[1]) : undefined;
}

export function getClientCsrfToken(): string | undefined {
  return getCookie(CSRF_COOKIE_NAME);
}

export async function authFetch<T>(input: string, init?: RequestInit): Promise<T> {
  const csrfToken = getClientCsrfToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init?.headers as Record<string, string>),
  };

  if (csrfToken) {
    headers[getCsrfHeaderName()] = csrfToken;
  }

  const response = await fetch(input, {
    ...init,
    credentials: "include",
    headers,
  });

  const payload = (await response.json().catch(() => ({}))) as {
    data?: T;
    error?: string;
  };

  if (!response.ok) {
    throw new Error(payload.error ?? "Request failed");
  }

  return (payload.data ?? payload) as T;
}

export interface NonceResponse {
  nonce: string;
  message: string;
  recipient: string;
  expiresAt: string;
}

export interface SessionResponse {
  authenticated: boolean;
  user?: {
    id: string;
    walletAddress: string;
    displayName: string | null;
    profileImage: string | null;
    network: string;
  };
  sessionId?: string;
}

export async function fetchNonce(walletAddress: string, provider: string): Promise<NonceResponse> {
  const params = new URLSearchParams({ walletAddress, provider });
  return authFetch<NonceResponse>(`/api/auth/nonce?${params.toString()}`);
}

export async function verifySignature(body: {
  walletAddress: string;
  signature: string;
  publicKey: string;
  nonce: string;
  provider: string;
}): Promise<{ success: boolean; user: SessionResponse["user"] }> {
  return authFetch(`/api/auth/verify`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function fetchSession(): Promise<SessionResponse> {
  return authFetch<SessionResponse>("/api/auth/session");
}

export async function refreshAuthSession(): Promise<{ success: boolean; user: SessionResponse["user"] }> {
  return authFetch("/api/auth/refresh", { method: "POST" });
}

export async function logoutSession(): Promise<void> {
  await authFetch("/api/auth/logout", { method: "POST" });
}
