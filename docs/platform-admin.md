# Platform Admin

Platform administrators operate NearMeet as a multi-tenant SaaS product.

## Access Control

Users must exist in the `platform_admins` table. The seed assigns Alice as platform admin.

- **Layout guard**: `/dashboard/platform-admin/layout.tsx` redirects non-admins to `/dashboard`
- **API guard**: `/api/platform-admin` returns 403 via `PermissionDeniedError`

## Dashboard Sections

| Route | Description |
|-------|-------------|
| `/dashboard/platform-admin` | DAU, MAU, orgs, revenue, MRR |
| `.../organizations` | Tenant list with plan/status |
| `.../subscriptions` | All org subscriptions |
| `.../revenue` | MRR, plan distribution |
| `.../health` | System health indicators |
| `.../usage` | Platform-wide usage (extendable) |
| `.../feature-flags` | SaaS feature gating |
| `.../api-usage` | Developer API volume |
| `.../webhooks` | Delivery failures |
| `.../marketplace` | Plugin marketplace ops |
| `.../developer-apps` | OAuth apps registry |
| `.../announcements` | Platform announcements |

## API

```
GET /api/platform-admin
GET /api/platform-admin?view=revenue|health|organizations|subscriptions
```

## Service

`platformAdminService` — metrics, org/sub lists, system health  
`revenueService` — MRR and plan distribution

## Metrics

Platform overview includes:

- Daily / monthly active users (session counts)
- Organization and meeting totals
- Active subscriptions and revenue
- Storage and API request aggregates
