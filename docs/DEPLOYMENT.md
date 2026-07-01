# NearMeet Deployment Guide

> **Step 15 complete.** See the full enterprise deployment guide: **[deployment.md](./deployment.md)**

## Quick Links

| Topic | Document |
|-------|----------|
| Deployment (all platforms) | [deployment.md](./deployment.md) |
| Docker | [docker.md](./docker.md) |
| CI/CD | [github-actions.md](./github-actions.md) |
| Production checklist | [production-checklist.md](./production-checklist.md) |
| Monitoring | [monitoring.md](./monitoring.md) |
| Security | [security.md](./security.md) |
| Backups | [backups.md](./backups.md) |
| Disaster recovery | [disaster-recovery.md](./disaster-recovery.md) |
| Scaling | [scaling.md](./scaling.md) |

## Quick Start

```bash
# Validate environment
pnpm ops:validate-env --production

# Run migrations
pnpm db:migrate:deploy

# Production Docker
docker compose -f docker-compose.prod.yml up -d

# Verify
curl https://your-domain/api/health/ready
```
