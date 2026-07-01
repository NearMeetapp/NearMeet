# Changelog

All notable changes to NearMeet are documented in this file.

Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added (Step 15 — Production Readiness)

- Production Docker multi-stage build with non-root user
- Docker Compose for development and production
- GitHub Actions CI: lint, typecheck, test, build, Prisma, Docker, security scan
- Deploy and preview workflow placeholders
- Health endpoints: `/api/health`, `/api/health/live`, `/api/health/ready`, `/api/version`
- Platform health checks for database, LiveKit, AI, NEAR, email
- Structured JSON logging with request/correlation IDs and audit logs
- In-process metrics and Sentry error tracking abstraction
- Security headers (CSP, HSTS, X-Frame-Options, etc.)
- Environment validation and startup scripts
- Backup/restore scripts and disaster recovery documentation
- Production checklist, scaling guide, and deployment documentation

## [0.1.0] - 2026-06-30

### Added

- Enterprise architecture and design system
- Prisma PostgreSQL database with Supabase support
- NEAR Protocol wallet authentication
- Enterprise dashboard and meeting management
- LiveKit video conferencing with collaboration features
- Communication platform (email, calendar, RSVP)
- NEAR smart contract integration
- Enterprise AI platform (transcripts, summaries, insights, search)

[Unreleased]: https://github.com/nearmeet/nearmeet/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/nearmeet/nearmeet/releases/tag/v0.1.0
