# Session Flow

Detailed session lifecycle for NearMeet authentication.

## Session Lifecycle Diagram

```mermaid
sequenceDiagram
    participant U as User
    participant C as Client
    participant W as NEAR Wallet
    participant A as API Server
    participant D as PostgreSQL

    U->>C: Click Connect Wallet
    C->>W: Open Wallet Selector
    W->>C: accountId + publicKey
    C->>A: GET /api/auth/nonce
    A->>D: Create WalletNonce
    A->>C: nonce + message + recipient
    C->>W: signMessage(NEP-413)
    W->>C: signature + publicKey
    C->>A: POST /api/auth/verify
    A->>A: verifySignature()
    A->>D: Mark nonce used
    A->>D: Create Session + RefreshToken
    A->>C: Set HttpOnly cookies
    C->>U: Redirect to dashboard
```

## Token Flow

### Login

1. **Access JWT** created with `jose.SignJWT`
2. **Refresh token** generated (`randomBytes(48)`)
3. Both hashes stored in database
4. Raw tokens set as cookies

### Authenticated Requests

1. Browser sends `nearmeet-session` cookie automatically
2. Middleware validates JWT on protected pages
3. API routes call `getServerSession()` for user context

### Silent Refresh

`useAuth()` hook refreshes every 10 minutes when authenticated:

```
POST /api/auth/refresh
  → Validate refresh token hash in DB
  → Revoke old refresh token
  → Issue new access JWT + refresh token
  → Update cookies
```

### Logout

```
POST /api/auth/logout
  → Soft-delete Session record
  → Revoke all RefreshTokens for user
  → Clear all auth cookies
  → Wallet signOut() on client
```

## Cookie Timeline

| Event | nearmeet-session | nearmeet-refresh | nearmeet-csrf |
|-------|-----------------|------------------|---------------|
| Login | Set (JWT) | Set (random) | Set (random) |
| Refresh | Rotated | Rotated | Rotated |
| Logout | Cleared | Cleared | Cleared |
| Expired | Middleware redirect | Refresh attempt → fail → redirect |

## Session Expiration

| Token | Default TTL | On Expiry |
|-------|-------------|-----------|
| Access JWT | 7 days | Middleware redirect to auth |
| Refresh token | 30 days | Full re-authentication required |
| Nonce | 5 minutes | New nonce required |

## Database Records

### Session

```sql
sessions (
  id UUID,           -- matches JWT jti
  userId UUID,
  token TEXT,        -- SHA-256 hash of JWT
  expiresAt TIMESTAMP,
  ipAddress TEXT,
  userAgent TEXT
)
```

### RefreshToken

```sql
refresh_tokens (
  id UUID,
  userId UUID,
  token TEXT,        -- SHA-256 hash
  expiresAt TIMESTAMP,
  revokedAt TIMESTAMP -- set on logout/refresh
)
```

## Error Paths

| Failure | Response | User Experience |
|---------|----------|-----------------|
| Invalid signature | 401 | Error on auth page |
| Expired nonce | 401 | Retry connect flow |
| Rate limited | 429 | Wait and retry |
| Invalid CSRF | 403 | Refresh page |
| Expired session | Redirect | `/auth/loading` |

## Server vs Client Session Access

| Context | Method |
|---------|--------|
| Server Components | `getServerSession()` |
| Server Actions | `getServerSession()` |
| API Routes | `verifyAccessToken()` from cookie |
| Client Components | `useAuth()` / `useSession()` |
| Middleware | `jwtVerify()` from cookie |

## Related

- [Authentication](./authentication.md)
- [Security](./security.md)
