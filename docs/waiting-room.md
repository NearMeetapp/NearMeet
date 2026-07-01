# Waiting Room

Participants without publish permissions remain in the waiting room until admitted.

## Flow

1. Token issued with `waitingRoom: true` for guests when room metadata enables waiting room
2. Client detects `!participant.permissions.canPublish`
3. Host sees queue in sidebar `WaitingRoomPanel`
4. Admit calls `POST /api/livekit/participants` with `action: "admit"`
5. Server runs `admitWaitingParticipant()` — promotes to PARTICIPANT with full grants

## Components

`WaitingRoomPanel`, `WaitingRoomCardItem`, existing `WaitingRoomCard` for guest holding screen

## Store

`waiting-room.store.ts` — queue, search, live updates from participant panel
