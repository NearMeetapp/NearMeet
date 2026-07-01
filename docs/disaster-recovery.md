# Disaster Recovery

## Multi-Region Failover

- **Primary**: US East (`US_EAST`)
- **Secondary**: US West, Europe, Asia, India
- **Standby**: Australia

Automatic failover via `getFailoverRegion()`. Cross-region replication is abstracted at the database layer (`DATABASE_READ_REPLICA_URL`).

## Backups

Existing backup scripts: `pnpm db:backup`, `pnpm db:restore`. See `docs/backups.md`.

## Recovery Procedures

1. Detect outage via `/api/platform/health` or monitoring alerts
2. Create incident via `incidentService.create()`
3. Enable maintenance mode: `runtimeConfigService.set("maintenance_mode", { enabled: true })`
4. Failover to secondary region
5. Restore from latest backup if data corruption
6. Verify with smoke tests on `/api/health/ready`
7. Resolve incident and disable maintenance mode

## RPO / RTO Targets

| Tier | RPO | RTO |
|------|-----|-----|
| Database | 1 hour | 30 min |
| Object storage | 24 hours | 1 hour |
| Cache | N/A (rebuild) | 5 min |

## Data Persistence

Critical state in PostgreSQL. Ephemeral cache rebuilds on restart. Queue jobs persisted in `QueueJob` table.
