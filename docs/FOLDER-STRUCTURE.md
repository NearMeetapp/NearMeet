# NearMeet — Folder Structure Reference

This document maps every directory in the project and its purpose.

## Root

| Path            | Purpose                              |
| --------------- | ------------------------------------ |
| `src/`          | Application source code              |
| `prisma/`       | Database schema, migrations, seed    |
| `contracts/`    | NEAR Rust smart contracts            |
| `emails/`       | Email HTML/React templates           |
| `tests/`        | Unit, integration, E2E tests         |
| `public/`       | Static assets (images, fonts, icons) |
| `docs/`         | Architecture, API, deployment docs   |
| `middleware.ts` | Next.js edge middleware              |

---

## `src/app/` — Routes

```
app/
├── (marketing)/
│   ├── layout.tsx              # Marketing shell (navbar + footer)
│   ├── page.tsx                # Landing page (/)
│   ├── features/page.tsx
│   ├── pricing/page.tsx
│   └── about/page.tsx
│
├── (auth)/
│   ├── layout.tsx
│   └── auth/loading/page.tsx   # Wallet auth loading state
│
├── (dashboard)/
│   ├── layout.tsx              # Sidebar + navbar shell
│   ├── dashboard/page.tsx
│   ├── create-meeting/page.tsx
│   ├── join-meeting/page.tsx
│   ├── history/page.tsx
│   ├── profile/page.tsx
│   └── settings/page.tsx
│
├── meeting/
│   └── [code]/
│       ├── page.tsx            # Meeting room
│       └── loading.tsx
│
├── api/
│   ├── auth/
│   │   ├── nonce/route.ts
│   │   ├── verify/route.ts
│   │   └── logout/route.ts
│   ├── meetings/
│   │   ├── route.ts
│   │   └── [id]/route.ts
│   ├── livekit/
│   │   └── token/route.ts
│   ├── invitations/
│   │   └── route.ts
│   ├── webhooks/
│   │   └── livekit/route.ts
│   └── health/route.ts
│
├── layout.tsx                  # Root layout
├── page.tsx                    # Redirects to marketing or dashboard
├── loading.tsx
├── error.tsx
├── global-error.tsx
└── not-found.tsx
```

---

## `src/components/` — Atomic Design

```
components/
├── atoms/
│   ├── wallet-address.tsx
│   ├── meeting-code-badge.tsx
│   ├── status-indicator.tsx
│   └── copy-button.tsx
│
├── molecules/
│   ├── meeting-card.tsx
│   ├── participant-avatar.tsx
│   ├── stat-card.tsx
│   ├── form-field.tsx
│   └── notification-item.tsx
│
├── organisms/
│   ├── navbar.tsx
│   ├── sidebar.tsx
│   ├── footer.tsx
│   ├── wallet-connect-button.tsx
│   ├── meeting-controls.tsx
│   ├── chat-panel.tsx
│   ├── participant-list.tsx
│   ├── invite-modal.tsx
│   ├── settings-modal.tsx
│   └── notifications-panel.tsx
│
├── templates/
│   ├── marketing-layout.tsx
│   ├── dashboard-layout.tsx
│   └── meeting-room-layout.tsx
│
├── ui/                         # Shadcn UI (generated in Step 4)
│
├── meeting/
│   ├── video-tile.tsx
│   ├── participant-tile.tsx
│   ├── grid-layout.tsx
│   ├── speaker-layout.tsx
│   ├── waiting-room.tsx
│   ├── raise-hand-indicator.tsx
│   ├── emoji-reactions.tsx
│   └── recording-indicator.tsx
│
├── dashboard/
│   ├── upcoming-meetings.tsx
│   ├── past-meetings.tsx
│   ├── analytics-chart.tsx
│   ├── meeting-scheduler.tsx
│   └── favorite-meetings.tsx
│
└── layout/
    ├── theme-provider.tsx
    ├── theme-toggle.tsx
    └── page-header.tsx
```

---

## `src/hooks/`

| File                   | Purpose                        |
| ---------------------- | ------------------------------ |
| `use-near-wallet.ts`   | Wallet connect/disconnect/sign |
| `use-auth.ts`          | Session state from JWT         |
| `use-meeting.ts`       | Meeting CRUD operations        |
| `use-livekit-room.ts`  | LiveKit room lifecycle         |
| `use-media-devices.ts` | Camera/mic/speaker selection   |
| `use-theme.ts`         | Dark/light theme toggle        |
| `use-notifications.ts` | In-app notifications           |
| `use-debounce.ts`      | Input debouncing               |
| `use-local-storage.ts` | Persistent client state        |

---

## `src/lib/`

```
lib/
├── auth/
│   ├── session.ts              # JWT create/verify
│   ├── near-signature.ts       # NEAR message verification
│   └── permissions.ts          # Host/participant checks
│
├── db/
│   └── prisma.ts               # Prisma client singleton
│
├── livekit/
│   ├── server.ts               # Server-side LiveKit SDK
│   └── token.ts                # Access token generation
│
├── near/
│   ├── wallet-selector.ts      # Wallet selector config
│   └── contract.ts             # Smart contract interactions
│
├── email/
│   └── resend.ts               # Resend client
│
├── validations/
│   ├── auth.schema.ts
│   ├── meeting.schema.ts
│   ├── invitation.schema.ts
│   └── user.schema.ts
│
└── utils.ts                    # cn() helper for Tailwind
```

---

## `src/services/`

| File                      | Purpose                        |
| ------------------------- | ------------------------------ |
| `user.service.ts`         | User CRUD, profile updates     |
| `meeting.service.ts`      | Meeting lifecycle              |
| `participant.service.ts`  | Join/leave, roles, permissions |
| `invitation.service.ts`   | Email invites via Resend       |
| `chat.service.ts`         | Chat message persistence       |
| `recording.service.ts`    | Recording metadata             |
| `notification.service.ts` | User notifications             |
| `analytics.service.ts`    | Dashboard analytics            |

---

## `src/utils/`

| File              | Purpose                              |
| ----------------- | ------------------------------------ |
| `meeting-code.ts` | Generate/validate codes (7FH3K-9DLS) |
| `date.ts`         | Date formatting utilities            |
| `crypto.ts`       | Hashing, nonce generation            |
| `rate-limit.ts`   | Rate limit helpers                   |
| `errors.ts`       | Custom error classes                 |
| `constants.ts`    | App-wide constants                   |

---

## `src/types/`

| File               | Purpose                     |
| ------------------ | --------------------------- |
| `index.ts`         | Barrel export               |
| `user.types.ts`    | User & profile types        |
| `meeting.types.ts` | Meeting & participant types |
| `auth.types.ts`    | Auth session types          |
| `livekit.types.ts` | LiveKit-specific types      |
| `api.types.ts`     | API request/response types  |
| `near.types.ts`    | NEAR wallet types           |

---

## `src/config/`

| File            | Purpose                             |
| --------------- | ----------------------------------- |
| `site.ts`       | Site metadata, SEO defaults         |
| `near.ts`       | NEAR network config                 |
| `livekit.ts`    | LiveKit config                      |
| `navigation.ts` | Nav links for marketing & dashboard |
| `features.ts`   | Feature flags                       |

---

## `src/styles/`

| File                | Purpose                            |
| ------------------- | ---------------------------------- |
| `globals.css`       | Tailwind directives, CSS variables |
| `themes.css`        | Light/dark theme tokens            |
| `animations.css`    | Custom keyframe animations         |
| `glassmorphism.css` | Glass effect utilities             |

---

## `prisma/`

| File            | Purpose               |
| --------------- | --------------------- |
| `schema.prisma` | Full database schema  |
| `seed.ts`       | Development seed data |

---

## `contracts/`

```
contracts/
├── nearmeet/
│   ├── src/lib.rs              # Smart contract logic
│   └── Cargo.toml
├── scripts/
│   └── deploy.sh
└── README.md
```

---

## `emails/`

| File                    | Purpose                     |
| ----------------------- | --------------------------- |
| `meeting-invite.tsx`    | Beautiful HTML invite email |
| `meeting-reminder.tsx`  | Reminder before meeting     |
| `meeting-cancelled.tsx` | Cancellation notice         |
| `components/`           | Shared email components     |

---

## `tests/`

```
tests/
├── unit/                       # Vitest unit tests
├── integration/                # API integration tests
└── e2e/                        # Playwright E2E tests
    ├── auth.spec.ts
    ├── meeting.spec.ts
    └── dashboard.spec.ts
```

---

## `public/`

```
public/
├── images/
│   ├── logo.svg
│   ├── hero.png
│   └── og-image.png
├── icons/
└── fonts/
```
