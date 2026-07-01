# GitHub Actions

CI/CD workflows for NearMeet.

## Workflows

| Workflow | File | Trigger | Purpose |
|----------|------|---------|---------|
| CI | `ci.yml` | push/PR to main, develop | Lint, typecheck, test, build, Prisma, Docker, security |
| Deploy Production | `deploy-production.yml` | tags `v*`, manual | Production deploy placeholder |
| Preview | `preview.yml` | pull requests | Preview deploy placeholder |

## CI Pipeline (`ci.yml`)

### Jobs

1. **Lint** — `pnpm lint` (zero warnings)
2. **Typecheck** — `pnpm typecheck` after Prisma generate
3. **Test** — `pnpm test` (Vitest unit + integration)
4. **Prisma** — migrate deploy against Postgres service + migration check
5. **Build** — `pnpm build` production bundle
6. **Contract** — Rust fmt, clippy, test (continues on error if toolchain unavailable)
7. **Docker** — multi-stage image build with GHA cache
8. **Security** — `pnpm audit` + Trivy filesystem scan

### CI Environment

Test jobs use synthetic env vars (see workflow file). `SKIP_ENV_VALIDATION=true` allows build without real secrets.

## Configuring Deploy

### Vercel (recommended for Next.js)

Add secrets:

- `VERCEL_TOKEN`
- `VERCEL_ORG_ID`
- `VERCEL_PROJECT_ID`

Uncomment Vercel steps in `deploy-production.yml` and `preview.yml`.

### Docker Registry

Push from `deploy-production.yml`:

```yaml
- uses: docker/login-action@v3
  with:
    registry: ghcr.io
    username: ${{ github.actor }}
    password: ${{ secrets.GITHUB_TOKEN }}
```

## Branch Protection

Recommended settings for `main`:

- Require CI workflow to pass
- Require PR reviews
- Require up-to-date branches

## Local CI Simulation

```bash
pnpm lint && pnpm typecheck && pnpm test && pnpm build
pnpm ops:migration-check
docker build -t nearmeet:local .
```

See [production-checklist.md](./production-checklist.md) before release.
