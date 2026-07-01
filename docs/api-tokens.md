# API Tokens

Organization-scoped API tokens via `ApiKey` model with `organizationId`.

## API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/api-tokens?organizationId=` | List tokens |
| POST | `/api/api-tokens?organizationId=` | Create token |

## Features

- Scoped permissions via `scopes` array
- Prefix display (`nm_…`) — raw key shown once on create
- Rotate and revoke via `apiTokenService`
- SHA-256 hashed storage
- Audit logged on create

## Service

`src/services/api-token.service.ts`

Requires `api_token.manage` permission.
