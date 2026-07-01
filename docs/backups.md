# Backup Strategy

Database backup and restore procedures for NearMeet.

## Scripts

| Command | Script | Purpose |
|---------|--------|---------|
| `pnpm db:backup` | `scripts/db/backup.ts` | Create PostgreSQL dump |
| `pnpm db:restore` | `scripts/db/restore.ts` | Restore from dump |

## Backup Schedule (Recommended)

| Environment | Frequency | Retention |
|-------------|-----------|-----------|
| Production | Daily automated + before migrations | 30 days |
| Staging | Weekly | 7 days |
| Local | Manual as needed | N/A |

## Supabase Managed Backups

If using Supabase:

1. Enable Point-in-Time Recovery (Pro plan)
2. Daily backups retained per plan limits
3. Use Supabase dashboard for restore to new project

## Self-Hosted / Docker PostgreSQL

### Manual Backup

```bash
DATABASE_URL="postgresql://..." pnpm db:backup
```

Output stored in `backups/` directory (gitignored).

### Automated Backup (cron)

```bash
0 2 * * * cd /app && DATABASE_URL="$DATABASE_URL" pnpm db:backup
```

Upload dumps to S3/GCS with lifecycle policy.

### Restore

```bash
DATABASE_URL="postgresql://..." pnpm db:restore backups/nearmeet-2026-06-30.sql
```

**Warning**: Restore overwrites data. Run on maintenance window with app traffic drained.

## Pre-Migration Backup

Always backup before `pnpm db:migrate:deploy`:

```bash
pnpm db:backup
pnpm db:migrate:deploy
```

## What to Backup

| Asset | Method |
|-------|--------|
| PostgreSQL | `db:backup` or Supabase PITR |
| LiveKit recordings | S3 bucket replication |
| Environment secrets | Secrets Manager / vault (not git) |
| NEAR contract state | On-chain (immutable); document contract ID |
| Docker images | Container registry tags |

## Verification

Monthly restore drill on staging:

1. Restore latest backup to staging DB
2. Run `pnpm ops:migration-check`
3. Smoke test application

See [disaster-recovery.md](./disaster-recovery.md) for full recovery procedures.
