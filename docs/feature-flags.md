# Feature Flags (SaaS)

NearMeet combines **organization feature flags** (Step 16) with **plan-based SaaS feature gating** (Step 19).

## Plan Features

Defined in `src/lib/saas/plans.ts` per tier:

| Key | Description |
|-----|-------------|
| `ai` | AI platform |
| `recording` | Meeting recording |
| `copilot` | AI Copilot |
| `smartContract` | NEAR smart contracts |
| `developerPlatform` | Developer API & OAuth |
| `marketplace` | Plugin marketplace |
| `enterpriseWorkspace` | Enterprise workspace |
| `customBranding` | White-label branding |
| `analytics` | Analytics dashboards |

## Runtime Check

```typescript
// Plan-level gate
await subscriptionService.isFeatureEnabled(orgId, "copilot");

// Combined helper on feature flags service
await featureFlagsService.isPlanFeatureEnabled(orgId, "copilot");
```

Org-level `FeatureFlag` rows can further override or complement plan defaults.

## Admin UI

- Organization: `/dashboard/admin/feature-flags`
- Platform: `/dashboard/platform-admin/feature-flags`

## Database

- `SubscriptionFeature` — normalized plan → feature rows
- `featuresJson` on `SubscriptionPlan` — denormalized cache for fast reads

## Enforcement Pattern

1. Check plan feature before enabling UI routes (e.g. Copilot nav)
2. Enforce in API handlers before expensive operations
3. Return upgrade prompt when feature disabled on current plan
