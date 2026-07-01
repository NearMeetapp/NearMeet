# Docker Guide

NearMeet production and development Docker configuration.

## Files

| File | Purpose |
|------|---------|
| `Dockerfile` | Multi-stage production image (standalone Next.js) |
| `Dockerfile.dev` | Development with hot reload |
| `docker-compose.yml` | Default — includes dev compose |
| `docker-compose.dev.yml` | Postgres + dev app |
| `docker-compose.prod.yml` | Production app + migrate profile |
| `.dockerignore` | Excludes secrets, node_modules, build artifacts |

## Production Image

Multi-stage build:

1. **deps** — install dependencies with pnpm
2. **builder** — Prisma generate + `next build` (standalone output)
3. **runner** — minimal Alpine image, non-root `nextjs` user (UID 1001)

Features:

- Non-root user
- Health check on `/api/health/live`
- Optimized layer caching
- Prisma client included for runtime queries

Build:

```bash
docker build -t nearmeet:latest .
```

Run:

```bash
docker run -p 3000:3000 --env-file .env.production nearmeet:latest
```

## Development

```bash
docker compose up
```

Starts PostgreSQL 16 and the dev app with volume mounts for hot reload.

## Production Compose

```bash
# Run migrations once
docker compose -f docker-compose.prod.yml --profile migrate run --rm migrate

# Start app
docker compose -f docker-compose.prod.yml up -d
```

Health check uses `/api/health/ready` (includes database).

## Environment Variables

Pass via `--env-file .env.production` or Coolify/Railway secrets UI.

Required for production: see `.env.production.example`.

`SKIP_ENV_VALIDATION=true` is set only during Docker **build**, not runtime.

## Resource Limits

Production compose sets:

- CPU limit: 2 cores
- Memory limit: 2 GB
- Reservations: 0.5 CPU, 512 MB

Adjust per load testing results in [scaling.md](./scaling.md).

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Build fails on env validation | Ensure `SKIP_ENV_VALIDATION=true` in Dockerfile builder stage |
| Health check fails | Verify `DATABASE_URL` and postgres connectivity |
| Prisma client missing | Rebuild image; ensure `pnpm db:generate` in builder |
| Permission denied | Image runs as `nextjs` user — check file ownership in COPY steps |
| Standalone build fails on Windows (EPERM symlink) | Enable [Developer Mode](https://learn.microsoft.com/en-us/windows/apps/get-started/enable-your-device-for-development) or build via Docker/CI on Linux |
