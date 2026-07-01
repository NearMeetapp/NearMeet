# OAuth Platform

Third-party applications register OAuth apps in the Developer Portal.

## Flow

1. Create OAuth app → receive `clientId` + `clientSecret`
2. Redirect user to consent screen (architecture)
3. Exchange authorization code for access + refresh tokens
4. Call API with `Authorization: Bearer <access_token>`

## PKCE

PKCE pair generation supported via `oauthService.generatePkce()`.

## Scopes

- `read:organizations`, `write:organizations`
- `read:meetings`, `write:meetings`
- `read:users`, `read:analytics`, `read:ai`
- `write:webhooks`

## Revocation

OAuth apps can be revoked via Developer Portal or API.
