# Participants Panel

Enterprise participant list synced from LiveKit room state.

## Data source

`useParticipantsPanel()` maps LiveKit `useParticipants()` to `ParticipantPanelEntry` including role from participant metadata, media state, connection quality, and waiting-room status (`!canPublish`).

## Features

- Search and sort (name, role, joined time)
- Host / moderator badges
- Pin, copy wallet, mute, promote, demote, transfer host, remove
- Waiting room section for non-publishers
- Raised hand queue

## Components

`MeetingParticipants`, `ParticipantCard`, `HostControls`, `WaitingRoomPanel`

## Moderation

Host actions call `POST /api/livekit/participants` with server-side permission checks.
