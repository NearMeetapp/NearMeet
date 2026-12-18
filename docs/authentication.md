# NearMeet Authentication

Production-ready Web3 authentication using **NEAR Protocol** wallet signatures and JWT sessions.

## Overview

NearMeet uses wallet-based authentication — no passwords. Users connect a NEAR wallet, sign a nonce-bound message (NEP-413), and receive a secure HTTP-only session cookie.

## Supported Wallets

| Wallet | Provider ID |
|--------|-------------|
| MyNearWallet | `my-near-wallet` |
| HERE Wallet | `here-wallet` |
| Sender Wallet | `sender` |
| Meteor Wallet | `meteor-wallet` |
| Nightly Wallet | `nightly` |

Configured in `src/lib/near/wallet-selector.ts`.

## Authentication Flow

```
User → Connect Wallet → Wallet Selector Modal
     → Approve Connection → GET /api/auth/nonce
     → Sign Message (NEP-413) → POST /api/auth/verify
     → JWT + Refresh Token → HttpOnly Cookies
     → Redirect to Dashboard
```

### Step-by-step

1. User clicks **Connect Wallet**
2. Wallet Selector modal opens
3. User selects wallet and approves connection
4. Server generates cryptographically secure 32-byte nonce (5-minute expiry)
5. User signs the auth message via `wallet.signMessage()`
6. Server verifies signature using `@near-wallet-selector/core` (`verifySignature`)
7. User/Wallet records created or linked in PostgreSQL
8. JWT access token + refresh token issued
9. Session stored in `Session` and `RefreshToken` tables
10. User redirected to dashboard (or `?redirect=` target)

## API Routes

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/auth/nonce` | Generate nonce for wallet |
| POST | `/api/auth/verify` | Verify signature, create session |
| POST | `/api/auth/refresh` | Refresh access token |
| POST | `/api/auth/logout` | Destroy session |
| GET | `/api/auth/session` | Get current session |

## Server Actions

Located in `src/actions/auth.actions.ts`:

- `connectWallet()` — generate nonce
- `verifyWallet()` — verify and set cookies
- `logout()` — clear session
- `refreshSession()` — rotate tokens
- `disconnectWallet()` — logout + redirect

## Hooks

| Hook | Purpose |
|------|---------|
| `useWallet()` | Wallet connection, signing, disconnect |
| `useAuth()` | Session state, logout, silent refresh |
| `useSession()` | Session-only accessor |
| `useProtectedRoute()` | Client-side route guard |

## Components

| Component | Location |
|-----------|----------|
| `WalletConnectButton` | `components/common/` |
| `WalletStatus` | `components/auth/` |
| `WalletDropdown` | `components/auth/` |
| `WalletAvatar` | `components/auth/` |
| `NetworkBadge` | `components/auth/` |
| `ConnectionStatus` | `components/auth/` |

## Auth Pages

| Route | Purpose |
|-------|---------|
| `/auth/loading` | Connect + sign flow |
| `/auth/success` | Post-auth confirmation |
| `/auth/error` | Auth failure display |

## Protected Routes

Middleware protects:

- `/dashboard`
- `/create-meeting`
- `/profile`
- `/settings`
- `/history`
- `/join-meeting`

Unauthenticated users redirect to `/auth/loading?redirect=...`.

## Database Models

| Model | Purpose |
|-------|---------|
| `Wallet` | NEAR account addresses |
| `WalletNonce` | One-time auth nonces |
| `WalletSignature` | Signature audit trail |
| `WalletVerification` | Verification records |
| `Session` | Active JWT sessions (hashed) |
| `RefreshToken` | Hashed refresh tokens |

## Environment Variables

```env
JWT_SECRET=                    # min 32 chars
JWT_EXPIRES_IN=7d              # access token TTL
NEXT_PUBLIC_NEAR_NETWORK=mainnet
NEXT_PUBLIC_APP_URL=http://localhost:3000
RATE_LIMIT_MAX=100
RATE_LIMIT_WINDOW_MS=60000
```

## Related Docs

- [Security](./security.md)
- [Session Flow](./session-flow.md)
