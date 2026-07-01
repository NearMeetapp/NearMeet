# NearMeet Platform

NearMeet is now a developer platform with versioned public APIs, OAuth, plugins, marketplace, and enterprise integrations.

## Architecture

```
src/platform/
├── api/          # Bearer auth, middleware, rate limits
├── sdk/          # TypeScript/JavaScript client
├── graphql/      # GraphQL schema + executor
├── openapi/      # OpenAPI 3.1 spec
├── webhooks/     # HMAC signing & verification
├── events/       # Internal event bus
└── oauth/        # (via services/oauth.service.ts)
```

## Public API v1

Base URL: `/api/v1`

Authenticate with `Authorization: Bearer <api_key_or_oauth_token>`.

| Resource | Scope |
|----------|-------|
| `/organizations` | `read:organizations` |
| `/meetings` | `read:meetings` |
| `/workspaces` | `read:organizations` |
| `/projects` | `read:organizations` |
| `/analytics` | `read:analytics` |
| `/webhooks` | `write:webhooks` |
| `/graphql` | varies |
| `/openapi` | public |

## Developer Portal

Dashboard → **Developer** (`/dashboard/developer`)

## Related Docs

- [Public API](./public-api.md)
- [OAuth](./oauth.md)
- [SDK](./sdk.md)
- [Webhooks](./webhooks.md)
- [Plugins](./plugins.md)
- [Marketplace](./marketplace.md)
- [Integrations](./integrations.md)
