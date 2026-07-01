# Public API

Versioned REST API at `/api/v1`.

## Authentication

```bash
curl -H "Authorization: Bearer nm_pub_..." https://app.nearmeet.app/api/v1/meetings?organizationId=...
```

Supports:
- Public API keys (`PublicApiKey`)
- Legacy org API keys (`ApiKey`)
- OAuth access tokens

## Rate Limiting

Default: 60 requests/minute per key prefix. Returns `429` when exceeded.

## Versioning

- **v1** — current stable
- v2/v3 — reserved for future breaking changes

## OpenAPI

GET `/api/v1/openapi` returns the full OpenAPI 3.1 specification.
