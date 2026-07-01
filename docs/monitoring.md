# Monitoring (Step 20)

Extends Step 15 monitoring with platform-wide dashboards.

## Metrics

`metricsService` aggregates:

- Request/error counts (from `appMetrics`)
- Memory usage
- Queue depth
- Cache hit/miss ratio
- Redis connection status

Persisted snapshots in `MetricSnapshot` table.

## Dashboards

Platform Operations UI sections:

- **Monitoring** — service health overview
- **Metrics** — resource utilization
- **Tracing** — recent OpenTelemetry spans

## API

```
GET /api/platform/metrics
GET /api/platform/health
```

## Service Health

`monitoringService.recordServiceHealth()` writes to `ServiceHealth` with per-service latency.

## Alerting Hook Points

Extend `incidentService.create()` when thresholds exceeded (future integration with PagerDuty/Opsgenie).
