# Activity Feed

Timeline of meeting events in the sidebar Activity tab.

## Event types

Participant joined/left, media changes, screen share, promotions, reactions, room lock/unlock, waiting room, admissions, removals.

## Store

`useActivityStore` in `notification.store.ts`

## Hook

`useActivityFeed()` returns ordered events newest-first.

## Notifications

Parallel `useNotificationStore` drives toast alerts for key events (join, raised hand, waiting room) via `CollaborationProvider`.
