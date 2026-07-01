# OpenTelemetry

Distributed tracing via `src/infrastructure/telemetry/tracer.ts`.

## Setup

Set `OTEL_ENABLED=true` in environment. Initialized in `src/instrumentation.ts` on Node.js startup.

## Usage

```typescript
await telemetryService.instrument("meeting.join", async () => {
  // business logic
});

const span = telemetryService.startSpan("queue.process");
span.attributes["queue"] = "email";
span.end();
```

## Span Context

Each span includes `traceId`, `spanId`, optional `parentSpanId` for distributed trace correlation.

## Integration Points

| Area | Span name pattern |
|------|-------------------|
| HTTP requests | Via middleware (request ID correlation) |
| Queue jobs | `queue.{name}` |
| AI calls | `ai.complete` |
| Database | Extend Prisma middleware |
| LiveKit | Webhook handlers |

## Export

When OTLP endpoint is configured, spans export to your observability backend. Default: in-memory ring buffer for platform ops UI.

## Logging Correlation

`telemetry/logging.ts` provides `enrichLogContext()` with sensitive data masking and sampling via `LOG_SAMPLE_RATE`.
