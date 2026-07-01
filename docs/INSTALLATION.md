# Installation Guide

## Prerequisites

- **Node.js** 20+ (tested with v24)
- **pnpm** 10+ (`npm install -g pnpm`)
- **PostgreSQL** (local or Supabase) — required from Step 6
- **Git** — optional; required for Husky pre-commit hooks

## Quick Start

```bash
# Clone and enter project
cd nearmeet

# Install dependencies (strict peer dependency checks enabled)
pnpm install

# Copy environment template
cp .env.example .env.local
# Edit .env.local with your values

# Run development server with Turbopack
pnpm dev
```

## Available Scripts

| Script             | Description                     |
| ------------------ | ------------------------------- |
| `pnpm dev`         | Start dev server with Turbopack |
| `pnpm build`       | Production build                |
| `pnpm start`       | Start production server         |
| `pnpm lint`        | ESLint (zero warnings policy)   |
| `pnpm format`      | Prettier format all files       |
| `pnpm typecheck`   | TypeScript strict check         |
| `pnpm test`        | Vitest unit/integration tests   |
| `pnpm test:e2e`    | Playwright E2E tests            |
| `pnpm db:generate` | Generate Prisma client          |
| `pnpm db:migrate`  | Run database migrations         |

## Environment Validation

All environment variables are validated at runtime using **Zod** via `@t3-oss/env-nextjs` in `src/config/env.ts`.

For CI or local scaffolding without secrets:

```env
SKIP_ENV_VALIDATION=true
```

## Git Hooks

Husky runs `lint-staged` on pre-commit:

- `*.{ts,tsx}` → ESLint fix + Prettier
- `*.{js,jsx,json,md,css}` → Prettier

Initialize Git to enable hooks:

```bash
git init
pnpm prepare
```

## Package Manager

This project uses **pnpm** exclusively. Do not use `npm install` or `yarn` — they will create conflicting lockfiles.

Configuration: `.npmrc` with `strict-peer-dependencies=true`.
