import "server-only";

import { prisma } from "@/lib/db";
import { loadRuntimeConfig } from "@/infrastructure/runtime/config";
import type { RuntimeConfigEntry } from "@/types/infrastructure.types";

export const runtimeConfigService = {
  async load() {
    await loadRuntimeConfig();
  },

  async list(): Promise<RuntimeConfigEntry[]> {
    const rows = await prisma.runtimeConfiguration.findMany({ orderBy: { key: "asc" } });
    return rows.map((r) => ({
      key: r.key,
      value: r.isSecret ? "[secret]" : r.valueJson,
      description: r.description,
    }));
  },

  async get(key: string) {
    const row = await prisma.runtimeConfiguration.findUnique({ where: { key } });
    if (!row) return null;
    return { key: row.key, value: row.valueJson, description: row.description };
  },

  async set(key: string, value: unknown, description?: string, updatedBy?: string) {
    return prisma.runtimeConfiguration.upsert({
      where: { key },
      update: { valueJson: value as object, description, updatedBy },
      create: { key, valueJson: value as object, description, updatedBy },
    });
  },
};
