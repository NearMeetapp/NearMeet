#!/usr/bin/env bash
set -euo pipefail

NETWORK="${1:-testnet}"
CONTRACT_ID="${2:-nearmeet.testnet}"

echo "Building NearMeet contract..."
cd "$(dirname "$0")/../nearmeet"
cargo build --target wasm32-unknown-unknown --release

echo "Deploying to $NETWORK as $CONTRACT_ID..."
near deploy "$CONTRACT_ID" \
  target/wasm32-unknown-unknown/release/nearmeet.wasm \
  --networkId "$NETWORK"

echo "Initializing contract..."
near call "$CONTRACT_ID" new "{\"owner\": \"$CONTRACT_ID\"}" \
  --accountId "$CONTRACT_ID" \
  --networkId "$NETWORK"

echo "Deployment complete."
