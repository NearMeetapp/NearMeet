# Production Checklist

Use this checklist before every production release.

## Pre-Release

- [ ] All CI jobs pass (lint, typecheck, test, build, Prisma, Docker)
- [ ] `CHANGELOG.md` updated for this release
- [ ] Version bumped in `package.json` / `APP_VERSION`
- [ ] Environment validated: `pnpm ops:validate-env --production`
- [ ] Migrations reviewed and tested on staging
- [ ] Security audit: `pnpm audit --audit-level=high`
- [ ] Secrets rotated if compromised or stale
- [ ] Backup verified (see [backups.md](./backups.md))

## Infrastructure

- [ ] PostgreSQL reachable (pooled + direct URLs)
- [ ] LiveKit Cloud project configured with webhook URL
- [ ] Resend domain verified
- [ ] NEAR contract deployed (if smart contract enabled)
- [ ] OpenAI API key and rate limits configured
- [ ] Sentry DSN configured (`SENTRY_DSN`)
- [ ] TLS/HTTPS enforced on public URL
- [ ] CDN/cache headers reviewed

## Deploy

- [ ] Run migrations: `pnpm db:migrate:deploy`
- [ ] Deploy application (Vercel / Docker / platform)
- [ ] Smoke test health endpoints
- [ ] Verify no error spike in Sentry/logs

## Post-Deploy Smoke Tests

- [ ] `GET /api/health` → 200
- [ ] `GET /api/health/live` → 200
- [ ] `GET /api/health/ready` → 200
- [ ] `GET /api/version` → correct version/commit
- [ ] NEAR wallet sign-in
- [ ] Create and join meeting
- [ ] Video/audio/screen share
- [ ] Chat and reactions
- [ ] Email invite delivery
- [ ] AI summary (if enabled)
- [ ] On-chain meeting (if contract enabled)

## Rollback Plan

- [ ] Previous Docker image tag or Vercel deployment ID documented
- [ ] Database rollback strategy understood (migrations may not be reversible)
- [ ] Incident contacts listed in runbook

## Sign-Off

| Role | Name | Date |
|------|------|------|
| Engineering | | |
| DevOps | | |
| Security | | |
