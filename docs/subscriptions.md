# Subscriptions

NearMeet SaaS subscriptions are managed through `OrganizationSubscription` linked to `SubscriptionPlan`.

## Plans

| Slug | Tier | Typical use |
|------|------|-------------|
| `free` | FREE | Individual / evaluation |
| `starter` | STARTER | Small teams |
| `professional` | PROFESSIONAL | Growing orgs with AI & copilot |
| `business` | BUSINESS | Multi-project teams |
| `enterprise` | ENTERPRISE | Unlimited quotas, dedicated support |

Plan definitions live in `src/lib/saas/plans.ts` and are synced to the database via `planService.ensurePlans()`.

## Lifecycle

```
TRIALING → ACTIVE → PAST_DUE → CANCELLED
                  ↘ PAUSED
```

### Operations

| Action | Service method |
|--------|----------------|
| Ensure default sub | `subscriptionService.ensureSubscription(orgId)` |
| Upgrade | `subscriptionService.upgrade(userId, orgId, planSlug)` |
| Downgrade | `subscriptionService.downgrade(...)` |
| Cancel | `subscriptionService.cancel(..., immediate?)` |
| Renew | `subscriptionService.renew(...)` |

Upgrades sync meeting, storage, AI, and recording quotas via `billingService.syncQuotasFromPlan()`.

## Feature Gating

Each plan defines boolean features in `featuresJson` and `SubscriptionFeature` rows. Check at runtime:

```typescript
await subscriptionService.isFeatureEnabled(organizationId, "copilot");
```

## UI

- **Subscription Center** — `/dashboard/billing`
- **Upgrade Dialog** — plan comparison and instant upgrade (no payment UI)

## Seed Data

Running `pnpm db:seed` creates a Professional subscription for the demo org and seeds all five plans.
