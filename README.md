# NearMeet

Production-ready decentralized video conferencing platform powered by **NEAR Protocol**.

## Overview

NearMeet is a Web3-native alternative to Google Meet. Users authenticate exclusively via NEAR Wallet, create and join HD video meetings with LiveKit WebRTC, and manage their conferencing lifecycle from a premium SaaS dashboard.

## Tech Stack

| Layer      | Technology                                                               |
| ---------- | ------------------------------------------------------------------------ |
| Frontend   | Next.js 15, React 19, TypeScript, Tailwind CSS, Shadcn UI, Framer Motion |
| Backend    | Next.js Server Actions, API Routes, Prisma ORM, PostgreSQL               |
| Auth       | NEAR Wallet Selector (Web3 only)                                         |
| Video      | LiveKit WebRTC                                                           |
| Email      | Resend API                                                               |
| Blockchain | NEAR Protocol (optional smart contract for metadata)                     |
| Deployment | Vercel, Supabase PostgreSQL, LiveKit Cloud                               |

## Project Structure

```
nearmeet/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── (marketing)/              # Public pages (landing, pricing, about)
│   │   ├── (auth)/                   # Auth loading & callback routes
│   │   ├── (dashboard)/              # Protected dashboard routes
│   │   ├── meeting/[code]/           # Meeting room
│   │   ├── api/                      # REST API routes
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── loading.tsx
│   │   ├── error.tsx
│   │   └── not-found.tsx
│   │
│   ├── components/
│   │   ├── atoms/                    # Smallest UI primitives
│   │   ├── molecules/                # Composed atoms
│   │   ├── organisms/                # Complex sections
│   │   ├── templates/                # Page layouts
│   │   ├── ui/                       # Shadcn UI components
│   │   ├── meeting/                  # Video room components
│   │   ├── dashboard/                # Dashboard components
│   │   └── layout/                   # Navbar, Sidebar, Footer
│   │
│   ├── hooks/                        # Custom React hooks
│   ├── lib/                          # Core libraries (auth, db, livekit)
│   ├── services/                     # Business logic services
│   ├── utils/                        # Pure utility functions
│   ├── types/                        # TypeScript type definitions
│   ├── styles/                       # Global styles & theme tokens
│   └── config/                       # App configuration & constants
│
├── prisma/                           # Database schema & migrations
├── contracts/                        # NEAR Rust smart contracts
├── emails/                           # HTML email templates (Resend)
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/                          # Playwright tests
│
├── public/                           # Static assets
├── docs/                             # Architecture & API documentation
├── middleware.ts                     # Auth, rate limiting, CSRF
├── .env.example
└── package.json
```

## Implementation Roadmap

| Step | Task                            | Status |
| ---- | ------------------------------- | ------ |
| 1    | Create project structure        | ✅     |
| 2    | Install dependencies            | ✅     |
| 3    | Setup Tailwind                  | ✅     |
| 4    | Setup Shadcn UI / Design System | ✅     |
| 5    | Setup Prisma                    | ✅     |
| 6    | Setup PostgreSQL                | ✅     |
| 7    | NEAR Wallet authentication      | ✅     |
| 8    | Dashboard                       | ⏳     |
| 9    | Meeting creation                | ⏳     |
| 10   | LiveKit video                   | ⏳     |
| 11   | Meeting room                    | ⏳     |
| 12   | Invite emails                   | ⏳     |
| 13   | History                         | ⏳     |
| 14   | Smart contract                  | ⏳     |
| 15   | Testing                         | ⏳     |
| 16   | Deployment                      | ⏳     |

## License

MIT
