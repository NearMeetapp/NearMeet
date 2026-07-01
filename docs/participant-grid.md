# Participant Grid

The participant grid scales from 1 to 100+ participants with automatic layout calculation.

## Grid calculation

`src/utils/media/grid-layout.ts`:

- Computes optimal rows/columns for 1–49 visible tiles per page
- Uses fixed 8px gap and 16:9 aspect ratio
- Paginates at 25 and 49 participants via `getTilesPerPage`

## Components

- `ParticipantGrid` — layout router (gallery, speaker, spotlight, sidebar)
- `GalleryLayout` — CSS grid with Framer Motion enter/exit
- `ParticipantTile` — video, overlay badges, speaking ring

## Tile contents

Each tile includes name, host/local badges, mic/camera indicators, connection quality bars, pin action, and avatar fallback when camera is off.

## Performance

- Memoized tile components
- Track deduplication prefers screen share over camera per participant
- Pagination limits DOM nodes for large meetings
