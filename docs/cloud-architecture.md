# Cloud Architecture

NearMeet Step 20 introduces `src/infrastructure/` — a modular cloud-native layer supporting multi-region deployment, caching, queuing, storage, observability, and operational tooling.

## Structure

```
src/infrastructure/
  cloud/regions.ts       — Multi-region routing
  cache/                 — Redis-ready cache abstraction
  queue/                 — Enterprise job queues
  storage/               — Multi-provider object storage
  telemetry/             — OpenTelemetry tracing + structured logging
  search/                — Hybrid keyword/semantic search
  workers/               — Background worker registry
  runtime/               — Dynamic configuration
  health/reliability.ts  — Circuit breakers, retries, timeouts
  edge/                  — AI routing, distributed rate limiting
```

## Services Layer

Business logic wraps infrastructure via `src/services/`:

- `cache.service.ts`, `queue.service.ts`, `worker.service.ts`
- `storage.service.ts`, `region.service.ts`, `telemetry.service.ts`
- `metrics.service.ts`, `monitoring.service.ts`, `cloud.service.ts`
- `runtime-config.service.ts`, `incident.service.ts`, `maintenance.service.ts`

## API Endpoints

Platform operations APIs (admin-guarded):

| Endpoint | Purpose |
|----------|---------|
| `/api/platform/health` | Aggregated service health |
| `/api/platform/metrics` | CPU, memory, queue, cache metrics |
| `/api/platform/regions` | Region list and primary |
| `/api/platform/queues` | Queue depth and recent jobs |
| `/api/platform/cache` | Cache hit/miss stats |
| `/api/platform/storage` | Object storage inventory |
| `/api/platform/runtime` | Live config and flags |
| `/api/platform/incidents` | Active incidents |
| `/api/platform/maintenance` | Maintenance windows |

## Admin UI

`/dashboard/platform-operations` — infrastructure, regions, queues, workers, monitoring, incidents, runtime config.

## Backward Compatibility

Existing Step 15 health endpoints (`/api/health/*`) and in-memory caches remain unchanged. Infrastructure adapters wrap existing patterns without breaking APIs.
