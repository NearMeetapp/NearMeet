# NearMeet Dashboard (Step 8)

Enterprise-grade dashboard for authenticated NEAR wallet users. Comparable in scope to Google Meet + Zoom + Slack + Linear admin experiences.

## Overview

The dashboard provides a full authenticated workspace for meeting management, analytics, notifications, and workspace collaboration — **without** meeting creation flow (Step 9).

### Routes

| Route | Description |
|-------|-------------|
| `/dashboard` | Home dashboard with stats, 6 widgets, templates, activity |
| `/dashboard/meetings` | Full meeting table with search, sort, filters, bulk select |
| `/dashboard/calendar` | Month/week views, today's meetings, recurring, sync placeholder |
| `/dashboard/analytics` | Recharts charts, heatmap, top participants |
| `/dashboard/notifications` | Categorized notifications with mark read / clear all |
| `/dashboard/workspace` | Workspace members, roles, storage |
| `/profile` | NEAR wallet profile card |
| `/settings` | Preferences, notifications, theme |

## Layout

### Shell (`DashboardShell`)

- **Collapsible sidebar** — desktop collapse via `useUIStore.sidebarCollapsed`
- **Mobile sheet sidebar** — hamburger menu on `< lg`
- **Top navbar** — breadcrumbs, global search, workspace switcher, notifications, theme, user menu
- **Command palette** — `⌘K` / `Ctrl+K` global navigation

### Responsive Breakpoints

- **Desktop** (`lg+`): Fixed sidebar + full navbar
- **Tablet** (`md`): Collapsed breadcrumbs, compact search
- **Mobile** (`sm`): Sheet sidebar, icon-only actions

## Home Dashboard

### Hero Welcome Section

Animated welcome banner with user display name (`WelcomeHero`).

### Quick Actions

- Create Instant Meeting → `/create-meeting?type=instant`
- Schedule Meeting → `/create-meeting?type=scheduled`
- Join Meeting → `/join-meeting`
- Copy Personal Meeting Link

### Statistics Cards (6)

| Card | Data Source |
|------|-------------|
| Meetings Hosted | `analyticsService.getUserStats` |
| Meetings Joined | Participant count |
| Hours in Meetings | Aggregated duration |
| Total Participants | Meeting analytics |
| Recordings | Recording count |
| AI Summaries | Summary count |

### Six Dashboard Widgets

1. **Meeting Insights** — meetings this week, avg duration, avg participants, completion rate
2. **Wallet Activity** — connected status, last login, session count, recent devices
3. **AI Usage** — transcripts, summaries, tokens, estimated cost
4. **Storage Usage** — recordings/files/images GB + usage %
5. **System Status** — Database, LiveKit, NEAR RPC, Email, OpenAI health
6. **Personal Meeting Link** — `nearmeet.app/l/<wallet>` with Copy, Share, QR Code

### Meeting Templates

Pre-configured templates linking to `/create-meeting?template=<id>`:

- Daily Standup, Interview, Client Meeting, Workshop
- Townhall, AMA, Classroom, Webinar

Config: `src/config/meeting-templates.ts`

## API Endpoints

| Method | Route | Service |
|--------|-------|---------|
| GET | `/api/analytics/dashboard` | Full dashboard analytics |
| GET | `/api/analytics/stats` | User stats only |
| GET | `/api/meetings?filter=upcoming\|past` | Meeting lists |
| GET | `/api/notifications` | Notification list |
| PATCH | `/api/notifications` | Mark read / clear all |
| GET | `/api/profile` | Extended user profile |
| GET | `/api/workspace` | Workspace info |
| GET | `/api/activity?limit=N` | Activity timeline |

All routes require JWT session via `getApiSession()`.

## Reusable Components

Located in `src/components/dashboard/`:

| Component | Purpose |
|-----------|---------|
| `AnalyticsCard` | Stat card with trend |
| `StatsGrid` | Responsive stats layout |
| `DashboardHeader` | Page title + actions |
| `ActivityTimeline` | Event timeline |
| `MeetingTable` | TanStack Table with bulk actions |
| `UpcomingMeetingsCard` | Upcoming list |
| `RecentMeetingsCard` | Past meetings list |
| `WorkspaceCard` | Workspace summary |
| `QuickActions` | Action buttons |
| `SearchBar` | Opens command palette |
| `NotificationBell` | Popover with tabs |
| `UserMenu` | Avatar dropdown |
| `ProfileCard` | Wallet profile widget |
| `MeetingTemplates` | Template grid |

Command palette: `src/components/common/command-palette.tsx`

## Data Fetching

### React Query

Hooks in `src/hooks/queries/`:

- `useDashboardAnalyticsQuery()` — enabled, 2min stale
- `useMeetingsQuery()` / `useUpcomingMeetingsQuery()` / `usePastMeetingsQuery()`
- `useNotificationsQuery()` — 60s refetch
- `useWorkspaceQuery()` / `useActivityQuery()` / `useProfileQuery()`

### Optimistic Updates

Notification mark-read and mark-all-read use optimistic cache updates in `useNotifications` and `NotificationBell`.

## Performance

- **Skeletons** — `AnalyticsCard`, widgets, `LoadingState`
- **Empty states** — `EmptyState` for lists and tables
- **Error states** — `ErrorState` with retry
- **Lazy loading** — `WelcomeHero`, `AnalyticsPageContent` via `dynamic()`
- **Memoization** — Table columns via `useMemo`
- **Dynamic imports** — Heavy chart pages

## Accessibility

- ARIA labels on sidebar, notifications, search, pagination
- Keyboard: `⌘K` command palette, focusable main content
- `useReducedMotion` in welcome hero (Framer Motion)
- Semantic landmarks: `<main>`, `<nav>`, `<aside>`, `role="list"`
- Status indicators with text labels (not color-only)

## File Structure

```
src/
├── app/(dashboard)/
│   ├── layout.tsx              # DashboardShell wrapper
│   ├── dashboard/
│   │   ├── page.tsx            # Home
│   │   ├── meetings/page.tsx
│   │   ├── calendar/page.tsx
│   │   ├── analytics/page.tsx
│   │   ├── notifications/page.tsx
│   │   └── workspace/page.tsx
│   ├── profile/page.tsx
│   └── settings/page.tsx
├── components/dashboard/
│   ├── dashboard-shell.tsx
│   ├── sidebar.tsx
│   ├── navbar.tsx
│   ├── widgets/                # 6 widgets
│   └── ...
├── services/
│   ├── analytics.service.ts
│   ├── notification.service.ts
│   ├── workspace.service.ts
│   └── user.service.ts
└── types/dashboard.types.ts
```

## What's NOT in Step 8

Per roadmap, the following are intentionally deferred:

- **Step 9**: Meeting creation/join implementation
- **Step 10**: LiveKit room integration
- **Step 11**: Full meeting room UI
- Calendar external sync (Google/Outlook)
- Workspace creation UI

## Development

```bash
pnpm dev
# Navigate to /dashboard (requires NEAR wallet auth)
```

Ensure `DATABASE_URL` and `JWT_SECRET` are configured. System status widgets reflect env var presence for LiveKit, Resend, and OpenAI.
