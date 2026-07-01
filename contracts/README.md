# NEAR Smart Contract — NearMeet

Rust smart contract for storing meeting metadata on NEAR Protocol.

## What Gets Stored On-Chain

- Meeting ID
- Host wallet address
- Meeting metadata hash (SHA-256)
- Creation timestamp
- Verification status

**Video streams and recordings are NEVER stored on-chain.**

## Structure

```
contracts/
├── nearmeet/
│   ├── src/
│   │   └── lib.rs          # Contract logic
│   └── Cargo.toml
├── scripts/
│   └── deploy.sh           # Deployment script
└── README.md
```

## Implementation

Full contract implementation in **Step 14**.

## Deploy

```bash
cd contracts/nearmeet
cargo build --target wasm32-unknown-unknown --release
near deploy --wasmFile target/wasm32-unknown-unknown/release/nearmeet.wasm
```
