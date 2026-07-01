import type { WalletProvider } from "@prisma/client";

const WALLET_ID_TO_PROVIDER: Record<string, WalletProvider> = {
  "my-near-wallet": "MY_NEAR_WALLET",
  "here-wallet": "HERE_WALLET",
  sender: "SENDER",
  "meteor-wallet": "METEOR",
  nightly: "OTHER",
};

export function mapWalletIdToProvider(walletId: string): WalletProvider {
  return WALLET_ID_TO_PROVIDER[walletId] ?? "OTHER";
}

export function getSupportedWalletIds(): string[] {
  return Object.keys(WALLET_ID_TO_PROVIDER);
}
