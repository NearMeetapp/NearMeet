# Blockchain Architecture

NearMeet Web3 infrastructure connects the NEAR smart contract, RPC layer, wallet authentication, and PostgreSQL.

## Layer Diagram

```mermaid
flowchart TB
  UI[Dashboard / Meeting Details]
  Actions[Server Actions]
  API[/api/near/*]
  ContractSvc[near-contract.service]
  RpcSvc[near-rpc.service]
  SyncSvc[near-sync.service]
  WalletSvc[near-wallet.service]
  EventsSvc[near-events.service]
  Contract[(NEAR Contract)]
  PG[(PostgreSQL)]
  RPC[NEAR RPC]

  UI --> Actions
  UI --> API
  Actions --> ContractSvc
  Actions --> SyncSvc
  API --> Actions
  ContractSvc --> UI
  SyncSvc --> RpcSvc
  SyncSvc --> EventsSvc
  SyncSvc --> PG
  RpcSvc --> RPC
  RPC --> Contract
  WalletSvc --> PG
```

## Services

| Service | Role |
|---------|------|
| `near-rpc.service.ts` | JSON-RPC view calls, transaction outcomes |
| `near-contract.service.ts` | Build contract call payloads |
| `near-wallet.service.ts` | Validate wallet ownership against session |
| `near-events.service.ts` | Parse `EVENT_JSON` logs |
| `near-sync.service.ts` | Sync `OnChainMeeting`, attendance, audit/activity logs |

## Security

- **Wallet ownership:** Session user must own the signing wallet
- **Host-only updates:** Contract checks `predecessor_account_id` against meeting owner
- **Replay protection:** Contract maintains nonce map per account
- **Input validation:** Zod schemas on all API routes and server actions
- **No large data on-chain:** Only hashes and compact metadata

## Networks

Environment variable `NEXT_PUBLIC_NEAR_NETWORK` switches between `testnet` and `mainnet`. RPC URLs and explorer links are configured in `src/config/near.ts`.

## Explorers

- **NearBlocks** (primary links in UI)
- **NEAR Explorer** (available via `nearExplorerUrl` in config)

## Error Handling

| Error | Handling |
|-------|----------|
| Wallet disconnected | UI prompts connect wallet |
| Contract unavailable | Graceful fallback, RPC errors surfaced |
| RPC timeout | 15s timeout in `near-rpc.service` |
| Unauthorized | 401/403 from API |
| Gas exceeded | Wallet surfaces error; sync marks `FAILED` |
