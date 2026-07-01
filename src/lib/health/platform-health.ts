import "server-only";

import { aiConfig, getOpenAIApiKey } from "@/config/ai";
import { nearConfig } from "@/config/near";
import { checkDatabaseHealth } from "@/lib/db/health";
import { env } from "@/config/env";

export type ServiceStatus = "healthy" | "degraded" | "unhealthy" | "disabled";

export interface ServiceHealth {
  status: ServiceStatus;
  latencyMs?: number | null;
  message?: string;
}

export interface PlatformHealth {
  status: "healthy" | "degraded" | "unhealthy";
  services: {
    database: ServiceHealth;
    livekit: ServiceHealth;
    ai: ServiceHealth;
    near: ServiceHealth;
    email: ServiceHealth;
  };
  timestamp: string;
}

async function checkLiveKit(): Promise<ServiceHealth> {
  const start = performance.now();
  try {
    if (!env.LIVEKIT_API_KEY || env.LIVEKIT_API_KEY === "dev") {
      return { status: "degraded", message: "Using development LiveKit credentials" };
    }
    const url = env.LIVEKIT_URL.replace(/\/$/, "");
    const res = await fetch(`${url}/`, {
      method: "GET",
      signal: AbortSignal.timeout(5000),
    });
    return {
      status: res.ok || res.status < 500 ? "healthy" : "degraded",
      latencyMs: Math.round(performance.now() - start),
    };
  } catch {
    return {
      status: "unhealthy",
      latencyMs: Math.round(performance.now() - start),
      message: "LiveKit unreachable",
    };
  }
}

function checkAI(): ServiceHealth {
  if (!aiConfig.enabled) return { status: "disabled", message: "AI disabled" };
  if (!getOpenAIApiKey()) {
    return { status: "degraded", message: "OpenAI not configured (mock mode)" };
  }
  return { status: "healthy" };
}

async function checkNear(): Promise<ServiceHealth> {
  if (!nearConfig.contractId) {
    return { status: "disabled", message: "Smart contract not configured" };
  }
  const start = performance.now();
  try {
    const res = await fetch(nearConfig.nodeUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: "health", method: "status", params: [] }),
      signal: AbortSignal.timeout(5000),
    });
    return {
      status: res.ok ? "healthy" : "degraded",
      latencyMs: Math.round(performance.now() - start),
    };
  } catch {
    return {
      status: "degraded",
      latencyMs: Math.round(performance.now() - start),
      message: "NEAR RPC unreachable",
    };
  }
}

function checkEmail(): ServiceHealth {
  if (!env.RESEND_API_KEY || env.RESEND_API_KEY.startsWith("re_dev")) {
    return { status: "degraded", message: "Email using development credentials" };
  }
  return { status: "healthy" };
}

function aggregateStatus(services: ServiceHealth[]): PlatformHealth["status"] {
  if (services.some((s) => s.status === "unhealthy")) return "unhealthy";
  if (services.some((s) => s.status === "degraded")) return "degraded";
  return "healthy";
}

export async function getPlatformHealth(): Promise<PlatformHealth> {
  const dbHealth = await checkDatabaseHealth();
  const database: ServiceHealth = {
    status:
      dbHealth.status === "healthy"
        ? "healthy"
        : dbHealth.status === "degraded"
          ? "degraded"
          : "unhealthy",
    latencyMs: dbHealth.database.latencyMs,
    message: dbHealth.prisma.status === "error" ? "Database connection failed" : undefined,
  };

  const [livekit, near] = await Promise.all([checkLiveKit(), checkNear()]);
  const ai = checkAI();
  const email = checkEmail();

  const services = { database, livekit, ai, near, email };
  const active = Object.values(services).filter((s) => s.status !== "disabled");

  return {
    status: aggregateStatus(active),
    services,
    timestamp: new Date().toISOString(),
  };
}

export async function isReady(): Promise<boolean> {
  const db = await checkDatabaseHealth();
  return db.status !== "unhealthy" && db.database.connected;
}
