import "server-only";

import type { Prisma } from "@prisma/client";
import { Prisma as PrismaNamespace } from "@prisma/client";

import { prisma } from "./prisma";
import { withRetry } from "./retry";

export type TransactionClient = Parameters<
  Parameters<typeof prisma.$transaction>[0]
>[0];

export interface TransactionOptions {
  maxWait?: number;
  timeout?: number;
  isolationLevel?: Prisma.TransactionIsolationLevel;
  retries?: number;
}

const DEFAULT_TRANSACTION_OPTIONS: TransactionOptions = {
  maxWait: 5000,
  timeout: 10000,
  isolationLevel: PrismaNamespace.TransactionIsolationLevel.ReadCommitted,
  retries: 2,
};

/**
 * Execute a callback inside a Prisma interactive transaction with optional retry.
 */
export async function withTransaction<T>(
  fn: (tx: TransactionClient) => Promise<T>,
  options: TransactionOptions = {},
): Promise<T> {
  const opts = { ...DEFAULT_TRANSACTION_OPTIONS, ...options };

  return withRetry(
    () =>
      prisma.$transaction(fn, {
        maxWait: opts.maxWait,
        timeout: opts.timeout,
        isolationLevel: opts.isolationLevel,
      }),
    { maxAttempts: (opts.retries ?? 2) + 1 },
  );
}

/**
 * Optimistic concurrency update — increments version and fails on conflict.
 */
export async function updateWithVersion<T extends { version: number }>(
  model: {
    update: (args: {
      where: { id: string; version: number };
      data: Record<string, unknown>;
    }) => Promise<T>;
  },
  id: string,
  currentVersion: number,
  data: Record<string, unknown>,
): Promise<T> {
  try {
    return await model.update({
      where: { id, version: currentVersion },
      data: { ...data, version: { increment: 1 } },
    });
  } catch {
    throw new Error(
      `Optimistic concurrency conflict: record ${id} was modified (expected version ${currentVersion})`,
    );
  }
}
