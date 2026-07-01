# NearMeet Design System

Storybook-ready component architecture. Every reusable component exports typed props interfaces.

## Architecture

```
src/components/
├── ui/           # Shadcn primitives (38 components)
├── common/       # Composed utilities + wallet/meeting buttons
├── meeting/      # Video room components + control bar
├── dashboard/    # Analytics cards + charts
├── layout/       # Theme toggle, page shells
└── providers/    # AppProviders, Toaster (Sonner), Query, Theme
```

## CVA Variants (`src/lib/cva/variants.ts`)

| Token                      | Variants                                                                                      |
| -------------------------- | --------------------------------------------------------------------------------------------- |
| `buttonVariants`           | default, secondary, outline, ghost, destructive, success, warning, meeting, near, glass, link |
| `badgeVariants`            | default, secondary, destructive, success, warning, outline, meeting, near, glass, live        |
| `controlBarButtonVariants` | default, active, danger, ghost                                                                |
| `cardVariants` (ui/card)   | default, glass, meeting                                                                       |

## Notifications

**Sonner** replaces shadcn toast entirely.

```typescript
import { notify } from "@/lib/toast";

notify.success("Meeting created");
notify.meeting("Host joined the room");
```

## Bottom Sheet

**Vaul** via `Drawer` (ui/drawer) and `BottomSheet` (common).

```tsx
<BottomSheet open={open} onOpenChange={setOpen} title="Settings" variant="glass">
  ...
</BottomSheet>
```

## Accessibility Checklist

- ARIA labels on all icon-only controls
- `role="toolbar"` on MeetingControlBar
- `role="status"` on live indicators
- Focus rings via `focus-visible:ring-2`
- `motion-reduce:` disables animations
- Keyboard: `⌘K` command palette

## Meeting Control Bar

```tsx
<MeetingControlBar
  meetingCode="7FH3K-9DLS"
  micEnabled={true}
  cameraEnabled={true}
  onMicToggle={() => {}}
  onLeave={() => {}}
/>
```

## Storybook (Step 15)

Each component exports `*Props` interface for Storybook autodocs:

```typescript
import type { Meta, StoryObj } from "@storybook/react";
import { MeetingControlBar, type MeetingControlBarProps } from "@/components/meeting";
```

## Component Index

### UI (Shadcn)

Accordion, AlertDialog, AspectRatio, Avatar, Badge, Breadcrumb, Button, Calendar, Card, Chart, Checkbox, Command, ContextMenu, Dialog, Drawer (Vaul), DropdownMenu, Form, HoverCard, Input, Label, Menubar, NavigationMenu, Popover, Progress, RadioGroup, Resizable, ScrollArea, Select, Separator, Sheet, Skeleton, Slider, Sonner, Switch, Table, Tabs, Textarea, Tooltip

### Common

Spinner, LoadingButton, EmptyState, ErrorState, LoadingState, Combobox, DatePicker, TimePicker, Pagination, DataTable, AvatarGroup, CommandPalette, KeyboardShortcuts, NotificationCenter, BottomSheet, WalletConnectButton, MeetingButton, JoinMeetingButton, LeaveMeetingButton, HostActionButton

### Meeting

LiveStatusDot, NetworkQualityBadge, SpeakingIndicator, RecordingIndicator, ParticipantBadge, MicButton, CameraButton, ScreenShareButton, CopyInviteButton, MeetingTimer, MeetingControlBar, JoinMeetingCard, WaitingRoomCard

### Dashboard

AnalyticsCard, AnalyticsChart
