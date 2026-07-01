# NearMeet Database Schema

Production-grade PostgreSQL schema via **Prisma ORM**. Supports Google Meet + Zoom + Discord level functionality.

## Overview

| Metric | Count |
|--------|-------|
| **Models** | 49 |
| **Enums** | 19 |
| **Soft delete** | All models (`deletedAt`) |
| **Primary keys** | UUID (`@default(uuid())`) |
| **Timestamps** | `createdAt`, `updatedAt` on every table |

## Entity Relationship Diagram

```mermaid
erDiagram
    User ||--o{ Wallet : has
    User ||--o{ Session : has
    User ||--o{ RefreshToken : has
    User ||--o| UserProfile : has
    User ||--o| UserPreferences : has
    User ||--o{ UserDevice : has
    User ||--o{ MeetingParticipant : joins
    User ||--o{ MeetingHost : hosts
    User ||--o{ Notification : receives
    User ||--o{ WorkspaceMember : belongs

    Wallet ||--o{ WalletNonce : has
    Wallet ||--o{ WalletSignature : has
    Wallet ||--o{ WalletVerification : has
    Wallet ||--o{ OnChainMeeting : owns

    Organization ||--o{ Workspace : contains
    Workspace ||--o{ WorkspaceMember : has
    Workspace ||--o{ Meeting : hosts
    Workspace ||--o{ ApiKey : has
    Workspace ||--o{ Webhook : has

    Meeting ||--o| MeetingSettings : has
    Meeting ||--o{ MeetingParticipant : has
    Meeting ||--o{ MeetingHost : has
    Meeting ||--o{ MeetingRecording : has
    Meeting ||--o{ MeetingTranscript : has
    Meeting ||--o| MeetingAnalytics : has
    Meeting ||--o| ScheduledMeeting : has
    Meeting ||--o| RecurringMeeting : has
    Meeting ||--o{ MeetingReminder : has
    Meeting ||--o{ Invitation : has
    Meeting ||--o| ChatRoom : has
    Meeting ||--o| OnChainMeeting : has
    Meeting ||--o{ MeetingMetrics : tracks
    Meeting ||--o{ MeetingSummary : has
    Meeting ||--o{ MeetingActionItem : has
    Meeting ||--o{ MeetingTranscriptChunk : has
    Meeting ||--o{ MeetingAIUsage : has
    Meeting ||--o{ MeetingEvent : tracks

    ChatRoom ||--o{ ChatMessage : contains
    ChatMessage ||--o{ MessageReaction : has
    ChatMessage ||--o| PinnedMessage : pinned

    Invitation ||--o{ InvitationEmail : sends
    MeetingRecording ||--o| RecordingFile : has
    UploadedFile ||--o| RecordingFile : stores
    UploadedFile ||--o| ProfileImage : stores

    Webhook ||--o{ WebhookEvent : logs
    MeetingParticipant ||--o{ ParticipantMetrics : tracks
```

## Domain Modules

### Authentication (7 models)

| Model | Purpose |
|-------|---------|
| `User` | Core identity (wallet-based) |
| `Session` | Active JWT sessions |
| `RefreshToken` | Token rotation and revocation |
| `Wallet` | NEAR wallet addresses (`address` unique index) |
| `WalletSignature` | Signature verification records |
| `WalletNonce` | Auth nonce for sign-in |
| `WalletVerification` | Verification audit trail |

### Meetings (8 models)

| Model | Purpose |
|-------|---------|
| `Meeting` | Core entity (`code` unique) |
| `MeetingSettings` | Lobby, recording, permissions (1:1) |
| `MeetingHost` | Host/co-host assignments |
| `MeetingParticipant` | Join lifecycle, roles, status |
| `MeetingRecording` | Recording metadata |
| `MeetingTranscript` | Full transcript storage |
| `MeetingAnalytics` | Aggregated stats (1:1) |

### Scheduling (4 models)

| Model | Purpose |
|-------|---------|
| `ScheduledMeeting` | One-time scheduled meetings |
| `RecurringMeeting` | Recurring patterns |
| `CalendarIntegration` | Google/Outlook/Apple sync |
| `MeetingReminder` | Pre-meeting reminders |

### Invitations (2 models)

| Model | Purpose |
|-------|---------|
| `Invitation` | Invites with `InvitationStatus` enum |
| `InvitationEmail` | Resend delivery tracking |

### Chat (4 models)

| Model | Purpose |
|-------|---------|
| `ChatRoom` | One room per meeting |
| `ChatMessage` | Typed messages |
| `MessageReaction` | Emoji reactions |
| `PinnedMessage` | Pinned messages |

### Organization (3 models)

| Model | Purpose |
|-------|---------|
| `Organization` | Top-level tenant |
| `Workspace` | Team spaces |
| `WorkspaceMember` | Role-based membership |

### Profile (3 models)

| Model | Purpose |
|-------|---------|
| `UserProfile` | Display name, bio, avatar |
| `UserPreferences` | Defaults and theme |
| `UserDevice` | Preferred media devices |

### Media (3 models)

| Model | Purpose |
|-------|---------|
| `UploadedFile` | File metadata (S3/UploadThing ready) |
| `RecordingFile` | Recording to file link |
| `ProfileImage` | Profile to file link |

### AI — Future Ready (4 models)

| Model | Purpose |
|-------|---------|
| `MeetingSummary` | AI summaries with `summaryVersion`, token usage, `processingStatus` |
| `MeetingActionItem` | Action items |
| `MeetingTranscriptChunk` | Time-coded segments with `language`, `modelName` |
| `MeetingAIUsage` | Per-request token/cost tracking with `modelName`, `processingStatus` |

All AI models support `AIProcessingStatus`: PENDING, PROCESSING, COMPLETED, FAILED, CANCELLED.

### Web3 (1 model)

| Model | Purpose |
|-------|---------|
| `OnChainMeeting` | NEAR contract metadata — `network`, `contractId`, `transactionHash`, `blockHeight`, `verificationStatus` |

Supports `NearNetwork`: TESTNET, MAINNET.

### Security and Audit (5 models)

| Model | Purpose |
|-------|---------|
| `AuditLog` | Compliance change log |
| `ActivityLog` | User activity feed |
| `ApiKey` | API access keys |
| `Webhook` | Outbound webhooks |
| `WebhookEvent` | Delivery tracking |

### Analytics (4 models)

| Model | Purpose |
|-------|---------|
| `DailyUsage` | Per-user daily aggregates |
| `MeetingMetrics` | Time-series quality metrics |
| `ParticipantMetrics` | Per-participant AV stats |
| `MeetingEvent` | Real-time event stream (Joined, Muted, Recording, etc.) |

`MeetingEvent` uses `MeetingEventType` for dashboard-friendly queries without scanning `ActivityLog`.

### Notifications (2 models)

| Model | Purpose |
|-------|---------|
| `Notification` | In-app notifications |
| `NotificationPreference` | Channel preferences |

## Enums

| Enum | Values |
|------|--------|
| `MeetingStatus` | DRAFT, SCHEDULED, WAITING, ACTIVE, ENDED, CANCELLED, ARCHIVED |
| `MeetingType` | INSTANT, SCHEDULED, RECURRING |
| `MeetingVisibility` | PUBLIC, PRIVATE, WORKSPACE |
| `MeetingRole` | HOST, CO_HOST, MODERATOR, PARTICIPANT, VIEWER |
| `ParticipantStatus` | INVITED, WAITING, ADMITTED, JOINED, RECONNECTING, LEFT, REMOVED, BANNED |
| `RecordingStatus` | PENDING, RECORDING, PROCESSING, COMPLETED, FAILED, DELETED |
| `NotificationType` | INFO, SUCCESS, WARNING, ERROR, MEETING, INVITE, REMINDER, CHAT, RECORDING, SYSTEM |
| `WorkspaceRole` | OWNER, ADMIN, MEMBER, GUEST |
| `WalletProvider` | MY_NEAR_WALLET, SENDER, HERE_WALLET, METEOR, OTHER |
| `CalendarProvider` | GOOGLE, OUTLOOK, APPLE, ICS, NONE |
| `MessageType` | TEXT, SYSTEM, EMOJI, FILE, REACTION, ANNOUNCEMENT |
| `DeviceType` | CAMERA, MICROPHONE, SPEAKER, AUDIO_INPUT, AUDIO_OUTPUT, VIDEO_INPUT |
| `InvitationStatus` | PENDING, SENT, DELIVERED, OPENED, ACCEPTED, DECLINED, EXPIRED, CANCELLED, BOUNCED |
| `NearNetwork` | TESTNET, MAINNET |
| `AIProcessingStatus` | PENDING, PROCESSING, COMPLETED, FAILED, CANCELLED |
| `MeetingEventType` | JOINED, LEFT, MUTED, UNMUTED, CAMERA_ON, CAMERA_OFF, SCREEN_SHARE_*, RECORDING_*, NETWORK_CHANGED, etc. |
| `OnChainStatus` | PENDING, SUBMITTED, CONFIRMED, FAILED |

## Production Features

### Optimistic Concurrency

`User`, `Meeting`, and `Workspace` include `version Int @default(1)`. Increment on update and use `updateWithVersion()` from `@/lib/db` to prevent conflicting writes.

### LiveKit Room Metadata

`Meeting` stores:

| Field | Purpose |
|-------|---------|
| `livekitRoomName` | Human-readable room name |
| `livekitRoomSid` | LiveKit room SID for webhooks/API |
| `livekitCreatedAt` | Room creation timestamp |
| `livekitEndedAt` | Room teardown timestamp |

## Key Indexes

| Field | Location |
|-------|----------|
| Wallet address | `wallets.address` (unique) |
| Meeting code | `meetings.code` (unique) |
| meetingId | All meeting child tables |
| userId | All user child tables |
| createdAt | All models |
| status | Meeting, Participant, Invitation, Recording |
| Composite | `[meetingId, userId]`, `[meetingId, status]`, `[userId, createdAt]` |

## Soft Delete

Every model has `deletedAt DateTime?`. Filter active records with `where: { deletedAt: null }`.

## Commands

See [Database Setup](./database-setup.md) for full infrastructure docs.

```bash
pnpm db:generate   # Generate Prisma Client
pnpm db:migrate    # Run migrations (dev)
pnpm db:migrate:deploy  # Apply migrations (production)
pnpm db:seed       # Seed demo data
pnpm db:studio     # Prisma Studio GUI
pnpm db:backup     # SQL backup
pnpm db:restore    # Restore from backup
```

## Migration

Initial: `prisma/migrations/20250629000000_init/migration.sql`
Production improvements: `prisma/migrations/20250629100000_production_improvements/migration.sql`

## Seed Data

`prisma/seed.ts` creates organization, workspace, 2 users with wallets, 3 meetings, chat, invitations, on-chain record, AI data, and analytics.
