# Contract Deployment

This document describes how to deploy the NearMeet contract. **Step 13 does not automate deployment** — follow these steps manually when ready.

## Prerequisites

- [Rust](https://rustup.rs/) with `wasm32-unknown-unknown` target
- [cargo-near](https://github.com/near/cargo-near) or NEAR CLI
- NEAR testnet account with sufficient NEAR for storage

## Build

```bash
cd contracts/nearmeet
rustup target add wasm32-unknown-unknown
cargo build --target wasm32-unknown-unknown --release
```

Output: `target/wasm32-unknown-unknown/release/nearmeet.wasm`

## Deploy (Testnet)

```bash
near deploy --accountId nearmeet.testnet --wasmFile target/wasm32-unknown-unknown/release/nearmeet.wasm

near call nearmeet.testnet new '{"owner": "nearmeet.testnet"}' --accountId nearmeet.testnet
```

## Configure NearMeet

Add to `.env.local`:

```env
NEXT_PUBLIC_NEAR_NETWORK=testnet
NEXT_PUBLIC_NEAR_CONTRACT_ID=nearmeet.testnet
NEXT_PUBLIC_ENABLE_SMART_CONTRACT=true
NEAR_PRIVATE_KEY=ed25519:...   # optional, for server-side calls
```

## Verify Deployment

```bash
near view nearmeet.testnet get_meeting_count
```

## Mainnet

1. Deploy to a mainnet account (e.g. `nearmeet.near`)
2. Set `NEXT_PUBLIC_NEAR_NETWORK=mainnet`
3. Update `NEXT_PUBLIC_NEAR_CONTRACT_ID`

## Storage Deposits

Meeting and attendance records require NEAR storage staking. The contract uses NEAR collections (`LookupMap`, `Vector`, `UnorderedMap`) with minimal writes per operation. Host accounts pay gas and storage on mutating calls.

## Quality Gates

Before deployment:

```bash
cargo test
cargo fmt --check
cargo clippy -- -D warnings
```

After backend integration:

```bash
pnpm typecheck
pnpm lint
pnpm test
```
