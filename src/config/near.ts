import type { NearConfig, NearNetwork } from "@/types/near.types";

const network = (process.env.NEXT_PUBLIC_NEAR_NETWORK ?? "testnet") as NearNetwork;

const NEAR_CONFIGS: Record<NearNetwork, NearConfig> = {
  testnet: {
    networkId: "testnet",
    nodeUrl: "https://rpc.testnet.near.org",
    walletUrl: "https://wallet.testnet.near.org",
    helperUrl: "https://helper.testnet.near.org",
    explorerUrl: "https://testnet.nearblocks.io",
    nearExplorerUrl: "https://explorer.testnet.near.org",
    contractId: process.env.NEXT_PUBLIC_NEAR_CONTRACT_ID,
  },
  mainnet: {
    networkId: "mainnet",
    nodeUrl: "https://rpc.mainnet.near.org",
    walletUrl: "https://wallet.near.org",
    helperUrl: "https://helper.mainnet.near.org",
    explorerUrl: "https://nearblocks.io",
    nearExplorerUrl: "https://explorer.near.org",
    contractId: process.env.NEXT_PUBLIC_NEAR_CONTRACT_ID,
  },
};

export const nearConfig = NEAR_CONFIGS[network];
export const nearNetwork = network;
