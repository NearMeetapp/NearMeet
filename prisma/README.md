# Prisma — NearMeet Database

48 models · 16 enums · UUID primary keys · soft delete on all tables.

See [docs/database-schema.md](../docs/database-schema.md) for full ER diagram and documentation.

## Quick Start

```bash
# 1. Configure DATABASE_URL in .env
# 2. Apply migration
pnpm db:migrate

# 3. Seed demo data
pnpm db:seed

# 4. Open Prisma Studio
pnpm db:studio
```

## Files

| File | Purpose |
|------|---------|
| `schema.prisma` | Full production schema |
| `seed.ts` | Realistic demo data |
| `migrations/` | Version-controlled SQL migrations |
