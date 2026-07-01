# Distributed Systems

NearMeet uses distributed patterns for enterprise scale:

## Components

| Pattern | Implementation |
|---------|----------------|
| Cache | `InMemoryCacheProvider` / `RedisCacheProvider` with namespacing |
| Queue | Priority queues, retry, dead-letter via `InMemoryQueue` |
| Workers | `workerService` + Prisma `Worker` / `WorkerExecution` |
| Regions | 6 global regions with geo routing and failover |
| Search | `HybridSearchEngine` — keyword + semantic |
| Storage | Provider abstraction (S3, R2, Azure, GCS, Local) |

## Reliability

- **Circuit breakers** — `CircuitBreaker` class in `health/reliability.ts`
- **Retries** — `withRetry()` with exponential backoff
- **Timeouts** — `withTimeout()` wrapper
- **Graceful degradation** — health status `healthy | degraded | unhealthy`

## Cross-Region

Primary region: `US_EAST`. Failover selects next `SECONDARY` region via `getFailoverRegion()`.

## Event Flow

```
API Request → tracer.startSpan() → service → queue.enqueue() → worker → cache invalidate
```

## Database Models

`QueueJob`, `Worker`, `PlatformRegion`, `ServiceHealth`, `MetricSnapshot` persist operational state.
