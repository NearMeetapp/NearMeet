import "server-only";

import { prisma } from "@/lib/db";
import { getCacheProvider, buildCacheKey } from "@/infrastructure/cache/provider";
import { CACHE_TTLS, cacheNamespaces } from "@/infrastructure/cache/namespaces";
import type { CacheNamespace } from "@/types/infrastructure.types";

export const cacheService = {
  async get<T>(namespace: CacheNamespace, id: string): Promise<T | null> {
    const key = cacheNamespaces[namespace](id);
    return getCacheProvider().get<T>(key);
  },

  async set<T>(namespace: CacheNamespace, id: string, value: T): Promise<void> {
    const key = cacheNamespaces[namespace](id);
    await getCacheProvider().set(key, value, CACHE_TTLS[namespace]);
  },

  async invalidate(namespace: CacheNamespace, id: string) {
    await getCacheProvider().delete(cacheNamespaces[namespace](id));
  },

  async invalidatePrefix(prefix: string) {
    await getCacheProvider().deletePrefix(buildCacheKey(prefix));
  },

  async stats() {
    return getCacheProvider().stats();
  },

  async recordMetrics(namespace: string) {
    const stats = await getCacheProvider().stats();
    return prisma.cacheMetrics.create({
      data: {
        namespace,
        hits: stats.hits,
        misses: stats.misses,
        keyCount: stats.keys,
      },
    });
  },
};
