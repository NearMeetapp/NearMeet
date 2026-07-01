# NEAR Smart Contract

NearMeet stores immutable meeting metadata and verification proofs on NEAR Protocol via the `nearmeet` Rust contract in `contracts/nearmeet/`.

## Modules

| Module | Responsibility |
|--------|----------------|
| `meeting.rs` | Meeting registry CRUD, indexes by code and owner |
| `attendance.rs` | Join, leave, verify attendance |
| `ownership.rs` | Transfer and verify ownership |
| `verification.rs` | Meeting lifecycle verification records |
| `events.rs` | On-chain JSON event emission |
| `storage.rs` | Borsh storage keys |
| `errors.rs` | Contract error types |
| `types.rs` | Shared structs and enums |
| `utils.rs` | Input validation helpers |

## Public Methods

- **Meetings:** `create_meeting`, `update_meeting_metadata`, `close_meeting`, `start_meeting`, `archive_meeting`, `meeting_exists`, `get_meeting`, `get_meeting_by_code`, `get_meetings_by_owner`, `get_meeting_count`
- **Ownership:** `transfer_ownership`, `verify_owner`, `ownership_history`
- **Attendance:** `join_meeting`, `leave_meeting`, `verify_attendance`, `attendance_history`, `attendance_count`, `finalize_attendance`, `get_verifications`

## What Is Stored On-Chain

Only compact verification metadata:

- Meeting ID, code, owner wallet, workspace
- Timestamps (created, scheduled, ended)
- Visibility, status, metadata hash, version
- Host verification hash
- Attendance records (wallet, join/leave, duration, verification status)

Media, chat, recordings, and large payloads remain off-chain.

## Development

```bash
cd contracts/nearmeet
cargo test
cargo fmt
cargo clippy
```

Build WASM:

```bash
cargo build --target wasm32-unknown-unknown --release
```

## Events

Contract logs use the format:

```
EVENT_JSON:MeetingCreated:{...json...}
```

The backend `near-events.service.ts` parses these for database synchronization.
