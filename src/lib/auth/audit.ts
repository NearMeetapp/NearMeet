import "server-only";

import type { AuditAction } from "@prisma/client";

import { prisma } from "@/lib/db";

export type AuthAuditEvent =
  | "WALLET_CONNECTED"
  | "WALLET_DISCONNECTED"
  | "FAILED_SIGNATURE"
  | "FAILED_VERIFICATION"
  | "SESSION_CREATED"
  | "SESSION_EXPIRED"
  | "SESSION_REFRESHED"
  | "LOGOUT";

const EVENT_TO_ACTION: Record<AuthAuditEvent, AuditAction> = {
  WALLET_CONNECTED: "LOGIN",
  WALLET_DISCONNECTED: "LOGOUT",
  FAILED_SIGNATURE: "LOGIN",
  FAILED_VERIFICATION: "LOGIN",
  SESSION_CREATED: "LOGIN",
  SESSION_EXPIRED: "LOGIN",
  SESSION_REFRESHED: "LOGIN",
  LOGOUT: "LOGOUT",
};

interface LogAuthEventInput {
  event: AuthAuditEvent;
  userId?: string | null;
  walletAddress?: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export async function logAuthEvent(input: LogAuthEventInput): Promise<void> {
  const { event, userId, walletAddress, metadata, ipAddress, userAgent } = input;

  try {
    await prisma.auditLog.create({
      data: {
        userId: userId ?? undefined,
        action: EVENT_TO_ACTION[event],
        entityType: "Auth",
        entityId: walletAddress ?? userId ?? "unknown",
        newValues: { event, ...metadata },
        ipAddress: ipAddress ?? undefined,
        userAgent: userAgent ?? undefined,
      },
    });
  } catch (error) {
    console.error("[auth] Failed to write audit log:", error);
  }
}
