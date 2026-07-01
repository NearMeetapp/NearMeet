# Database Setup — NearMeet

Production-ready PostgreSQL infrastructure using **Supabase** and **Prisma ORM**.

## Architecture

```
┌─────────────────┐     pooled (6543)      ┌──────────────────────┐
│  Next.js App    │ ─────────────────────► │  Supabase PostgreSQL │
│  (Prisma Client)│                        │  + Supavisor Pooler  │
└─────────────────┘                        └──────────────────────┘
        │                                              │
        │ direct (5432)                                │ read replica (optional)
        └──────── migrations / Studio ────────────────┘
```

| Connection | URL env var | Port | Use case |
|------------|-------------|------|----------|
| Pooled | `DATABASE_URL` | 6543 | App runtime, serverless, API routes |
| Direct | `DIRECT_URL` | 5432 | Migrations, `db push`, Prisma Studio |
| Read replica | `DATABASE_READ_REPLICA_URL` | varies | Analytics dashboards (future) |

## Supabase Setup

1. Create a project at [supabase.com](https://supabase.com).
2. Go to **Project Settings → Database**.
3. Copy connection strings:
   - **Transaction pooler** → `DATABASE_URL` (add `?pgbouncer=true&connection_limit=1&sslmode=require`)
   - **Direct connection** → `DIRECT_URL` (add `?sslmode=require`)
4. Add both to `.env.local` (see `.env.example`).

### SSL

Production connections must use SSL. Supabase URLs include SSL by default; for self-hosted Postgres add `?sslmode=require` to both URLs.

### Connection Pooling

- **Development**: pooled URL is optional; direct URL works for local Postgres.
- **Production / Vercel**: always use pooled `DATABASE_URL` with `connection_limit=1` for serverless.
- **Migrations**: always use `DIRECT_URL` (Prisma sets this via `directUrl` in `schema.prisma`).

## Environment Variables

```env
DATABASE_URL=postgresql://postgres.[ref]:[password]@...pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1&sslmode=require
DIRECT_URL=postgresql://postgres.[ref]:[password]@...pooler.supabase.com:5432/postgres?sslmode=require
DATABASE_READ_REPLICA_URL=   # optional
DB_SLOW_QUERY_MS=200         # optional — slow query threshold
DB_LOG_QUERIES=false         # optional — force query logging
```

Validated at runtime via `src/config/env.ts`.

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm db:generate` | Generate Prisma Client |
| `pnpm db:migrate` | Create & apply migrations (dev) |
| `pnpm db:migrate:deploy` | Apply migrations (production CI) |
| `pnpm db:push` | Push schema without migration (prototyping only) |
| `pnpm db:reset` | Reset database and re-seed |
| `pnpm db:seed` | Run seed script |
| `pnpm db:studio` | Open Prisma Studio |
| `pnpm db:backup` | Export SQL dump via `pg_dump` |
| `pnpm db:restore <file>` | Restore from SQL dump via `psql` |

### First-time setup

```bash
cp .env.example .env.local
# Fill in Supabase DATABASE_URL and DIRECT_URL

pnpm db:generate
pnpm db:migrate        # or db:migrate:deploy in CI
pnpm db:seed
```

### Production deploy (CI)

```bash
pnpm db:generate
pnpm db:migrate:deploy
```

## Prisma Client

Location: `src/lib/db/`

| Module | Purpose |
|--------|---------|
| `prisma.ts` | Global singleton with query extensions |
| `config.ts` | Runtime detection (dev / prod / serverless / edge) |
| `metrics.ts` | In-memory query performance buffer |
| `retry.ts` | Connection retry with exponential backoff |
| `transactions.ts` | Safe transactions + optimistic concurrency helper |
| `health.ts` | Database health checks |
| `shutdown.ts` | Graceful disconnect on SIGINT/SIGTERM |

### Features

- **Global singleton** — one client per process; reused in dev via `globalThis`
- **Query timing** — every query measured via Prisma `$extends`
- **Slow query detection** — warns when queries exceed `DB_SLOW_QUERY_MS` (default 200ms)
- **Error logging** — failed queries logged with duration
- **Connection retry** — exponential backoff for transient failures
- **Graceful shutdown** — `$disconnect` on process signals

### Usage

```typescript
import { prisma, withTransaction, updateWithVersion } from "@/lib/db";

// Standard query
const user = await prisma.user.findUnique({ where: { id } });

// Safe transaction
await withTransaction(async (tx) => {
  await tx.meeting.update({ ... });
  await tx.meetingEvent.create({ ... });
});

// Optimistic concurrency (User, Meeting, Workspace have version field)
await updateWithVersion(prisma.meeting, meetingId, currentVersion, { name: "Updated" });
```

## Health Check

`GET /api/health` returns:

```json
{
  "status": "healthy",
  "service": "nearmeet",
  "database": {
    "connected": true,
    "latencyMs": 12,
    "migrationVersion": "20250629100000_production_improvements",
    "migrationCount": 2
  },
  "prisma": { "status": "ok", "clientInitialized": true },
  "environment": {
    "runtime": "development",
    "nodeEnv": "development",
    "validation": { "valid": true, "errors": [] }
  },
  "metrics": {
    "totalQueries": 1,
    "slowQueries": 0,
    "avgDurationMs": 12,
    "maxDurationMs": 12
  },
  "timestamp": "2026-06-29T12:00:00.000Z"
}
```

Status codes: `200` (healthy/degraded), `503` (unhealthy).

## Runtime Modes

| Mode | Detection | Pool limit |
|------|-----------|------------|
| Development | `NODE_ENV=development` | default |
| Production | `NODE_ENV=production` | default |
| Serverless | Vercel / Lambda | `connection_limit=1` |
| Edge | Vercel edge | `connection_limit=1` |

## Backups

### Supabase (recommended for production)

1. **Dashboard**: Project Settings → Database → Backups (daily on Pro plan).
2. **Point-in-time recovery**: available on Pro+ plans.
3. **Manual export**: use `pnpm db:backup` with `DIRECT_URL` set.

### Local backup / restore

Requires PostgreSQL client tools (`pg_dump`, `psql`):

```bash
pnpm db:backup
pnpm db:restore backups/nearmeet-2026-06-29T12-00-00.sql
```

Backup files are stored in `backups/` (gitignored).

## Read Replicas

When Supabase read replica is enabled:

1. Set `DATABASE_READ_REPLICA_URL` in environment.
2. Use `getReadReplicaUrl()` from `@/lib/db` for analytics queries.
3. Keep writes on primary `DATABASE_URL`.

## Security Checklist

- [ ] `DATABASE_URL` uses SSL in production (`sslmode=require`)
- [ ] `DIRECT_URL` is set in production for migrations
- [ ] Secrets stored in Vercel/Supabase env, not committed
- [ ] `JWT_SECRET` is 32+ characters
- [ ] Row Level Security (optional) configured in Supabase for direct client access
- [ ] Regular backups enabled on Supabase Pro

## Troubleshooting

| Issue | Fix |
|-------|-----|
| `P1001: Can't reach database` | Check Supabase project status, IP allowlist, SSL params |
| Migration fails on pooled URL | Use `DIRECT_URL`; migrations require direct connection |
| Too many connections | Use pooled URL with `connection_limit=1` on serverless |
| Slow queries | Check `/api/health` metrics; add indexes; raise `DB_SLOW_QUERY_MS` |
| Prisma Client out of sync | Run `pnpm db:generate` after schema changes |

## Related Docs

- [Database Schema](./database-schema.md) — models, enums, relationships
- [Architecture](./ARCHITECTURE.md) — system overview
