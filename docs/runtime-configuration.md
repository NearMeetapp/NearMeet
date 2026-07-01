# Runtime Configuration

Dynamic configuration without redeployment.

## Storage

`RuntimeConfiguration` Prisma model — key/value JSON with optional secrets flag.

## Flags

| Key | Purpose |
|-----|---------|
| `maintenance_mode` | Block writes, show maintenance banner |
| `read_only_mode` | Emergency read-only |

## API

```
GET /api/platform/runtime
```

## Service

```typescript
await runtimeConfigService.set("feature.new_ui", { enabled: true });
const flags = cloudService.getFlags();
```

## Live Reload

`cloudService.bootstrap()` loads config on startup. Call `loadRuntimeConfig()` to refresh.

## UI

`/dashboard/platform-operations/runtime` — view flags and config entries.

## Security

Secret values masked in API responses (`isSecret: true`).
