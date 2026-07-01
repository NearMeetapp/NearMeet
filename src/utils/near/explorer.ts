import type { NearNetwork } from "@/types/near.types";

const EXPLORERS: Record<
  NearNetwork,
  { nearBlocks: string; nearExplorer: string; label: string }
> = {
  testnet: {
    nearBlocks: "https://testnet.nearblocks.io",
    nearExplorer: "https://explorer.testnet.near.org",
    label: "Testnet",
  },
  mainnet: {
    nearBlocks: "https://nearblocks.io",
    nearExplorer: "https://explorer.near.org",
    label: "Mainnet",
  },
};

export function getExplorerConfig(network: NearNetwork) {
  return EXPLORERS[network];
}

export function buildAccountExplorerUrl(network: NearNetwork, accountId: string) {
  return `${EXPLORERS[network].nearBlocks}/address/${accountId}`;
}

export function buildTransactionExplorerUrl(network: NearNetwork, txHash: string) {
  return `${EXPLORERS[network].nearBlocks}/txns/${txHash}`;
}

export function buildContractExplorerUrl(network: NearNetwork, contractId: string) {
  return `${EXPLORERS[network].nearBlocks}/address/${contractId}`;
}
