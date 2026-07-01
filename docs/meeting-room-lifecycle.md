# Meeting Room Lifecycle

## States

| State | Description |
|-------|-------------|
| `initialize` | Page mounted |
| `connecting` | Loading stages running |
| `connected` | LiveKit `ConnectionState.Connected` |
| `reconnecting` | Auto/manual reconnect with backoff |
| `disconnected` | Lost connection or timeout |
| `left` | User left voluntarily |
| `ended` | Meeting ended |
| `expired` | Past expiration |
| `deleted` | Meeting removed |
| `room_closed` | Host closed room |

## Loading stages

1. checking_meeting  
2. checking_wallet  
3. generating_token  
4. connecting  
5. preparing_devices  
6. joining_room  
7. connected  

## Leave cleanup

`resetMeetingSession()` clears `meeting-room.store`, legacy meeting store, participants, devices, and UI panels.

## Reconnect

- Max 8 attempts, exponential backoff (1s → 30s cap)
- Countdown shown in `MeetingReconnectOverlay`
- Manual reconnect or cancel → leave

## Connection timeout

45s without `connected` → lifecycle `disconnected`.
