import type { CacheNamespace } from "@/types/infrastructure.types";
import { buildCacheKey, getCacheProvider } from "@/infrastructure/cache/provider";

export const CACHE_TTLS: Record<CacheNamespace, number> = {
  meeting: 60_000,
  organization: 300_000,
  user: 300_000,
  session: 86_400_000,
  ai: 120_000,
  api: 60_000,
  webhook: 30_000,
  oauth: 600_000,
  marketplace: 600_000,
  search: 180_000,
};

export const cacheNamespaces = {
  meeting: (id: string) => buildCacheKey("meeting", id),
  organization: (id: string) => buildCacheKey("organization", id),
  user: (id: string) => buildCacheKey("user", id),
  session: (id: string) => buildCacheKey("session", id),
  ai: (id: string) => buildCacheKey("ai", id),
  api: (id: string) => buildCacheKey("api", id),
  webhook: (id: string) => buildCacheKey("webhook", id),
  oauth: (id: string) => buildCacheKey("oauth", id),
  marketplace: (id: string) => buildCacheKey("marketplace", id),
  search: (hash: string) => buildCacheKey("search", hash),
};

export async function invalidateNamespace(namespace: CacheNamespace, id: string) {
  const provider = getCacheProvider();
  await provider.delete(cacheNamespaces[namespace](id));
}

export async function getCached<T>(namespace: CacheNamespace, id: string): Promise<T | null> {
  return getCacheProvider().get<T>(cacheNamespaces[namespace](id));
}

export async function setCached<T>(namespace: CacheNamespace, id: string, value: T): Promise<void> {
  await getCacheProvider().set(cacheNamespaces[namespace](id), value, CACHE_TTLS[namespace]);
}
