# Authentication Security

Security architecture for NearMeet Web3 authentication.

## Core Principles

1. **Never trust the client** — all signature verification happens on the server
2. **One-time nonces** — prevent replay attacks
3. **Short-lived nonces** — 5-minute expiry window
4. **Hashed tokens in database** — raw tokens never stored
5. **HttpOnly cookies** — JavaScript cannot access session tokens
6. **CSRF protection** — double-submit cookie pattern on mutating routes

## Nonce Security

| Property | Implementation |
|----------|----------------|
| Generation | `crypto.randomBytes(32)` — 256-bit entropy |
| Storage | `WalletNonce` table with `usedAt` flag |
| Expiry | 5 minutes (`NONCE_EXPIRY_MINUTES`) |
| Single use | Marked `usedAt` on successful verify |
| Replay prevention | Rejected if `usedAt !== null` or expired |

## Signature Verification

Uses **NEP-413** standard via `@near-wallet-selector/core`:

```typescript
verifySignature({ publicKey, signature, message, nonce, recipient })
```

Verification checks:

- Signature cryptographically valid against stored message
- Nonce matches stored record
- Nonce not expired or already used
- Wallet address matches signed account ID

## Session Security

### Access Token (JWT)

- Signed with `HS256` using `jose`
- Stored in HttpOnly cookie `nearmeet-session`
- Payload: `userId`, `walletAddress`, `sessionId`, `network`
- TTL: `JWT_EXPIRES_IN` (default 7 days)

### Refresh Token

- 48-byte random hex string
- SHA-256 hash stored in `RefreshToken` table
- HttpOnly cookie `nearmeet-refresh`
- 30-day expiry
- Rotated on each refresh (old token revoked)

### Database Storage

| Field | Stored Value |
|-------|-------------|
| `Session.token` | SHA-256 hash of JWT |
| `RefreshToken.token` | SHA-256 hash of refresh token |

## Cookie Configuration

| Cookie | HttpOnly | SameSite | Secure (prod) |
|--------|----------|----------|---------------|
| `nearmeet-session` | Yes | Lax | Yes |
| `nearmeet-refresh` | Yes | Lax | Yes |
| `nearmeet-csrf` | No | Lax | Yes |

## CSRF Protection

Mutating auth routes (`logout`, `refresh`) require:

1. `nearmeet-csrf` cookie value
2. Matching `X-CSRF-Token` header
3. Constant-time comparison

Origin header validated in middleware for `/api/auth/*` POST requests.

## Rate Limiting

| Endpoint | Limit | Window |
|----------|-------|--------|
| Nonce generation | 10 | 1 minute |
| Signature verify | 5 | 1 minute |
| Session refresh | 20 | 1 minute |
| Logout | 10 | 1 minute |

Implemented via in-memory `checkRateLimit()` keyed by IP + action.

## Middleware

Edge middleware (`src/middleware.ts`):

- Validates JWT on protected routes using `jose.jwtVerify`
- Redirects unauthenticated users to `/auth/loading`
- Validates Origin on auth API mutations

## Audit Logging

All auth events logged to `AuditLog`:

| Event | Audit Action |
|-------|-------------|
| Wallet Connected | LOGIN |
| Wallet Disconnected | LOGOUT |
| Failed Signature | LOGIN |
| Failed Verification | LOGIN |
| Session Created | LOGIN |
| Session Expired | LOGIN |
| Session Refreshed | LOGIN |
| Logout | LOGOUT |

## Multi-Network

Architecture supports:

- NEAR Testnet (`NEXT_PUBLIC_NEAR_NETWORK=testnet`)
- NEAR Mainnet (`NEXT_PUBLIC_NEAR_NETWORK=mainnet`)

Network stored in JWT payload and `WalletVerification.metadata`.

Future chain support: extend `WalletProvider` enum and wallet selector modules.

## Security Checklist

- [ ] `JWT_SECRET` is 32+ random characters in production
- [ ] HTTPS enabled (Secure cookies)
- [ ] Supabase/database credentials not exposed
- [ ] Rate limits appropriate for production traffic
- [ ] Audit logs monitored for failed verifications

---

## Production Hardening (Step 15)

### HTTP Security Headers

Configured in `next.config.ts`:

| Header | Value |
|--------|-------|
| `Strict-Transport-Security` | max-age=63072000; includeSubDomains; preload |
| `X-Frame-Options` | DENY |
| `X-Content-Type-Options` | nosniff |
| `Referrer-Policy` | strict-origin-when-cross-origin |
| `Permissions-Policy` | camera/microphone self only |
| `Content-Security-Policy` | Restrictive default-src, frame-ancestors none |
| `X-Powered-By` | Removed (`poweredByHeader: false`) |

### Environment & Secrets

- Validated at startup via Zod (`src/config/env.ts`)
- Pre-deploy validation: `pnpm ops:validate-env --production`
- Never commit `.env`, `.env.production`, or `.env.staging`
- Use platform secrets managers (Vercel, AWS SM, Railway)

### Dependency Security

- CI runs `pnpm audit --audit-level=high`
- Trivy filesystem scan in GitHub Actions
- Pin dependencies via `pnpm-lock.yaml`

### CORS & Origin

- Auth API mutations validate `Origin` header in middleware
- No broad CORS — same-origin by default for API routes

### XSS & Clickjacking

- CSP restricts script and frame sources
- `X-Frame-Options: DENY` and CSP `frame-ancestors 'none'`
- React auto-escapes rendered content; sanitize AI outputs (`src/lib/ai/utils/sanitize.ts`)

### Rate Limiting

Global config via `RATE_LIMIT_MAX` and `RATE_LIMIT_WINDOW_MS`. Auth endpoints have stricter per-action limits.

### Error Exposure

- Production errors tracked via Sentry (optional)
- Stack traces not exposed to clients in API responses
- Structured JSON logs without sensitive fields

### Docker Security

- Production image runs as non-root user (`nextjs:1001`)
- `.dockerignore` excludes secrets and `.env.*`
- Minimal Alpine runtime image

See [production-checklist.md](./production-checklist.md) and [monitoring.md](./monitoring.md).
