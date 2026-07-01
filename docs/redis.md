# Redis / Cache Layer

## Abstraction

`CacheProvider` interface in `src/infrastructure/cache/provider.ts`:

```typescript
get<T>(key): Promise<T | null>
set<T>(key, value, ttlMs?): Promise<void>
delete(key): Promise<void>
deletePrefix(prefix): Promise<void>
stats(): Promise<{ hits, misses, keys }>
```

## Namespaces

| Namespace | TTL | Use |
|-----------|-----|-----|
| `meeting` | 60s | Meeting state |
| `organization` | 5m | Org metadata |
| `user` | 5m | User profiles |
| `session` | 24h | Auth sessions |
| `ai` | 2m | AI response cache |
| `api` | 60s | API responses |
| `webhook` | 30s | Webhook dedup |
| `oauth` | 10m | OAuth state |
| `marketplace` | 10m | Plugin listings |
| `search` | 3m | Search results |

## Key Format

`nm:{namespace}:{id}` via `buildCacheKey()`.

## Redis

Set `REDIS_URL` to enable Redis-ready adapter. Falls back to in-memory when unset.

## Metrics

`cacheService.recordMetrics()` persists to `CacheMetrics` table.

## Invalidation

```typescript
await cacheService.invalidate("meeting", meetingId);
await cacheService.invalidatePrefix("organization");
```
