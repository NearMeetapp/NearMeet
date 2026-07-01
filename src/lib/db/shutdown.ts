import "server-only";

import type { PrismaClient } from "@prisma/client";

let shutdownRegistered = false;

export function registerGracefulShutdown(client: PrismaClient): void {
  if (shutdownRegistered || typeof process === "undefined") return;
  shutdownRegistered = true;

  const shutdown = async (signal: string) => {
    console.info(`[db] Received ${signal}, disconnecting Prisma...`);
    try {
      await client.$disconnect();
      console.info("[db] Prisma disconnected gracefully");
    } catch (error) {
      console.error("[db] Error during Prisma disconnect:", error);
    }
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));

  if (process.env.NODE_ENV !== "production") {
    process.on("beforeExit", () => void shutdown("beforeExit"));
  }
}
