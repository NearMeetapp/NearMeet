# Layout System

NearMeet supports multiple in-meeting layout modes with persisted user preference.

## Modes

| Mode | Component | Behavior |
|------|-----------|----------|
| Gallery | `GalleryLayout` | Equal grid of all participants |
| Speaker | `SpeakerLayout` | Large active/pinned/screen share + filmstrip |
| Spotlight | `SpotlightLayout` | Focused participant or gallery fallback |
| Sidebar | `SpeakerLayout` (reversed) | Speaker view with sidebar filmstrip |

## State

`participant-grid.store.ts`:

- `layoutMode` — current view (persisted)
- `pinnedParticipantId` — manual pin override
- `activeSpeakerId` — from LiveKit speaking participants
- `autoLayout` — auto-switch to speaker on screen share

## Controls

`LayoutSwitcher` in the media toolbar switches modes. Screen share auto-switches to speaker view via `useScreenShare`.

## Animations

Framer Motion handles tile join/leave and layout transitions. Respects `prefers-reduced-motion`.
