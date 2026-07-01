# High Availability

## Application Layer

- Kubernetes HPA: 3–20 replicas (`helm/nearmeet/`)
- Pod Disruption Budget: min 2 available
- Rolling deployments with readiness probes on `/api/health/ready`
- Liveness probes on `/api/health/live`

## Database

- Connection pooling via Prisma
- Optional read replica: `DATABASE_READ_REPLICA_URL`
- Retry logic in `src/lib/db/retry.ts`

## Cache

- Redis cluster-ready abstraction
- In-memory fallback for single-node dev

## Queues

- Dead-letter queue for failed jobs
- Worker heartbeat monitoring
- Priority processing for critical jobs

## Health Checks

| Endpoint | Purpose |
|----------|---------|
| `/api/health/live` | Process alive |
| `/api/health/ready` | Dependencies ready |
| `/api/platform/health` | Full platform status |

## Circuit Breakers

Prevent cascade failures when external services (LiveKit, AI, NEAR) are down.

## Status Aggregation

`healthy` → all services OK  
`degraded` → non-critical issues  
`unhealthy` → critical service failure
