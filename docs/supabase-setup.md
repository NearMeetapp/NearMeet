# Supabase Setup — NearMeet

NearMeet uses Supabase in two ways:

1. **PostgreSQL** — Prisma via `DATABASE_URL` / `DIRECT_URL` (primary data store)
2. **Supabase SDK** — optional `@supabase/ssr` + `@supabase/server` for Auth, Storage, Realtime

Primary app auth remains **NEAR wallet + JWT**. Supabase Auth is optional infrastructure.

## 1. Install packages

Already included in `package.json`:

```bash
pnpm add @supabase/supabase-js @supabase/ssr @supabase/server
```

## 2. Environment variables

From **Project Settings → API** and **Database**:

```env
# Public (browser + server SSR client)
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...

# Server (@supabase/server — auth verification, admin client)
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...
SUPABASE_JWKS_URL=https://<project-ref>.supabase.co/auth/v1/.well-known/jwks.json

# Database (Prisma — required for the app)
DATABASE_URL=postgresql://postgres.<ref>:<password>@...pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1&sslmode=require
DIRECT_URL=postgresql://postgres.<ref>:<password>@...pooler.supabase.com:5432/postgres?sslmode=require
```

| Variable | Required for | Notes |
|----------|--------------|-------|
| `DATABASE_URL` | App database | Pooled, port **6543** |
| `DIRECT_URL` | Migrations | Direct, port **5432** |
| `NEXT_PUBLIC_SUPABASE_*` | Browser client | Safe to expose |
| `SUPABASE_SECRET_KEY` | Admin / server-only | **Never** commit or expose to client |

## 3. Client utilities

| File | Use |
|------|-----|
| `src/lib/supabase/client.ts` | Client Components (`createSupabaseBrowserClient`) |
| `src/lib/supabase/server.ts` | Server Actions, Route Handlers (`createSupabaseServerClient`) |
| `src/lib/supabase/admin.ts` | Trusted server admin (`createSupabaseAdminClient`) |

## 4. First-time database

```bash
pnpm db:generate
pnpm db:migrate
pnpm db:seed   # optional
```

## 5. Verify

```bash
curl http://localhost:3000/api/health
```

Should report `"database": { "connected": true }` when `DATABASE_URL` is correct.

## Related

- [database-setup.md](./database-setup.md) — pooling, backups, Prisma
- [authentication.md](./authentication.md) — NEAR wallet auth (primary)
