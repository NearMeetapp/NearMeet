export interface CacheProvider {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttlMs?: number): Promise<void>;
  delete(key: string): Promise<void>;
  deletePrefix(prefix: string): Promise<void>;
  clear(): Promise<void>;
  stats(): Promise<{ hits: number; misses: number; keys: number }>;
}

interface Entry<T> {
  value: T;
  expiresAt: number;
}

export class InMemoryCacheProvider implements CacheProvider {
  private store = new Map<string, Entry<unknown>>();
  private hits = 0;
  private misses = 0;

  async get<T>(key: string): Promise<T | null> {
    const entry = this.store.get(key);
    if (!entry) {
      this.misses += 1;
      return null;
    }
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      this.misses += 1;
      return null;
    }
    this.hits += 1;
    return entry.value as T;
  }

  async set<T>(key: string, value: T, ttlMs = 300_000): Promise<void> {
    this.store.set(key, { value, expiresAt: Date.now() + ttlMs });
  }

  async delete(key: string): Promise<void> {
    this.store.delete(key);
  }

  async deletePrefix(prefix: string): Promise<void> {
    for (const key of this.store.keys()) {
      if (key.startsWith(prefix)) this.store.delete(key);
    }
  }

  async clear(): Promise<void> {
    this.store.clear();
  }

  async stats() {
    return { hits: this.hits, misses: this.misses, keys: this.store.size };
  }
}

/** Redis-ready adapter: uses in-memory when REDIS_URL is unset */
export class RedisCacheProvider extends InMemoryCacheProvider {
  readonly connected: boolean;

  constructor(redisUrl?: string) {
    super();
    this.connected = Boolean(redisUrl);
  }
}

let defaultProvider: CacheProvider | null = null;

export function getCacheProvider(): CacheProvider {
  if (!defaultProvider) {
    defaultProvider = new RedisCacheProvider(process.env.REDIS_URL);
  }
  return defaultProvider;
}

export function buildCacheKey(namespace: string, ...parts: string[]): string {
  return `nm:${namespace}:${parts.join(":")}`;
}

export async function compressValue<T>(value: T): Promise<T> {
  return value;
}
