# Enterprise Queues

## Queue Names

`email`, `ai`, `recording`, `webhook`, `calendar`, `notification`, `search`, `analytics`, `cleanup`, `retry`, `dead-letter`

## Usage

```typescript
queueService.enqueue("email", {
  name: "send-invite",
  data: { to: "user@example.com" },
  priority: "HIGH",
  maxAttempts: 3,
});
```

## Features

- Priority ordering (CRITICAL → LOW)
- Scheduled jobs via `delayMs`
- Retry with backoff
- Dead-letter queue after max attempts
- Prisma persistence in `QueueJob`

## Monitoring

```
GET /api/platform/queues
```

Returns depth, dead-letter count, and recent jobs.

## Workers

Register handlers via `workerService.register()`. Executions logged to `WorkerExecution`.

## Scheduler

`schedulerService.scheduleJob()` enqueues delayed jobs.
