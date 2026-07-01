# Logging

Centralized logging for NearMeet.

## Logger

Location: `src/lib/logger/index.ts`

### Log Levels

Configure via `LOG_LEVEL` env var: `debug` | `info` | `warn` | `error` (default: `info`).

### Formats

| Environment | Format |
|-------------|--------|
| Production | JSON (one object per line) |
| Development | Human-readable with timestamp and level |

### Request Context

Propagate IDs across a request:

```typescript
import { logger, withRequestContext } from "@/lib/logger";

withRequestContext({ requestId: "req-abc", correlationId: "corr-xyz" }, () => {
  logger.info("Processing meeting join", { meetingId });
});
```

Middleware sets `x-request-id` header on matched routes.

### Audit Logs

Security-sensitive actions:

```typescript
import { auditLog } from "@/lib/logger";

auditLog("session.revoked", userId, { sessionId });
```

Audit entries include `audit: true` in JSON context for log filtering.

## Log Fields

```json
{
  "level": "info",
  "message": "Meeting created",
  "timestamp": "2026-06-30T12:00:00.000Z",
  "requestId": "req-abc",
  "correlationId": "corr-xyz",
  "context": { "meetingId": "..." }
}
```

## Production Recommendations

1. Ship stdout/stderr to centralized log aggregator (CloudWatch, Datadog, Loki)
2. Set `LOG_LEVEL=warn` in production unless debugging
3. Never log secrets, tokens, or PII
4. Filter audit logs for compliance dashboards
5. Correlate with Sentry via shared `requestId`

## Database Query Logging

Optional via `DB_LOG_QUERIES=true` and slow query threshold `DB_SLOW_QUERY_MS` (see database config).

## Error Logging

Unhandled errors should use both:

```typescript
logger.error("Failed to create meeting", { error: String(err) });
errorTracking.captureException(err, { meetingId });
```

See [monitoring.md](./monitoring.md) for error tracking setup.
