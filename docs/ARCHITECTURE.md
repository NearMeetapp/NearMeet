# NearMeet Architecture

## System Overview

```mermaid
flowchart TB
    subgraph Client["Client (Next.js 15)"]
        UI[React UI]
        Wallet[NEAR Wallet Selector]
        LK[LiveKit Client SDK]
    end

    subgraph Server["Next.js Server"]
        SA[Server Actions]
        API[API Routes]
        MW[Middleware]
    end

    subgraph External["External Services"]
        PG[(PostgreSQL / Supabase)]
        LKC[LiveKit Cloud]
        RS[Resend Email]
        NEAR[NEAR Protocol]
    end

    UI --> Wallet
    UI --> LK
    UI --> SA
    UI --> API
    MW --> API
    SA --> PG
    API --> PG
    API --> LKC
    API --> RS
    Wallet --> NEAR
    LK --> LKC
```

## Module Responsibilities

### `src/app/`

Next.js App Router pages organized by route groups:

- `(marketing)` — Public SEO pages
- `(auth)` — Wallet connection flow
- `(dashboard)` — Authenticated user area
- `meeting/[code]` — Real-time video room
- `api/` — REST endpoints for webhooks, tokens, invites

### `src/components/`

Atomic Design hierarchy:

- **atoms** — Button variants, badges, avatars
- **molecules** — Form fields, meeting cards, stat widgets
- **organisms** — Navbar, sidebar, control bar, chat panel
- **templates** — Dashboard layout, meeting room layout
- **ui/** — Shadcn primitives (auto-generated)
- **meeting/** — Video-specific components
- **dashboard/** — Dashboard-specific components
- **layout/** — Shared layout shells

### `src/lib/`

Core infrastructure:

- `auth/` — NEAR wallet session, JWT handling
- `db/` — Prisma client singleton
- `livekit/` — Token generation, room management
- `near/` — NEAR SDK helpers
- `validations/` — Zod schemas

### `src/services/`

Business logic layer (decoupled from UI):

- `user.service.ts`
- `meeting.service.ts`
- `participant.service.ts`
- `invitation.service.ts`
- `recording.service.ts`
- `notification.service.ts`
- `analytics.service.ts`

### `src/hooks/`

Custom React hooks:

- `use-near-wallet.ts`
- `use-meeting.ts`
- `use-livekit-room.ts`
- `use-theme.ts`
- `use-media-devices.ts`

### `contracts/`

NEAR Rust smart contract storing meeting metadata on-chain (optional verification layer).

### `emails/`

React Email / HTML templates for Resend:

- Meeting invite
- Meeting reminder
- Meeting cancelled

## Security Model

1. **Authentication** — NEAR wallet signature → JWT session cookie
2. **Authorization** — Host vs participant roles enforced server-side
3. **Meeting access** — Password, public/private, waiting room
4. **Rate limiting** — Middleware-level per-IP throttling
5. **Validation** — Zod on all inputs (client + server)
6. **CSRF** — Token validation on mutating API routes

## Data Flow: Join Meeting

1. User connects NEAR wallet → signs auth message
2. Server verifies signature → creates/updates user → issues JWT
3. User navigates to `/meeting/{code}`
4. Server validates meeting access (password, capacity, expiry)
5. Server generates LiveKit token with role (host/participant)
6. Client connects to LiveKit room → WebRTC media streams
7. Participant events synced to PostgreSQL via webhooks
