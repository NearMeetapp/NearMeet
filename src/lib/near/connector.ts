"use client";

import { NearConnector, type NearWalletBase } from "@hot-labs/near-connect";

import { nearNetwork } from "@/config/near";

let connectorInstance: NearConnector | null = null;

/**
 * Singleton NEAR Connect connector (manifest wallets include Intear, Meteor, HOT, etc.).
 * Optional WalletConnect: pass a SignClient via `walletConnect` if you need WC-only mobile wallets
 * (`NEXT_PUBLIC_WC_PROJECT_ID` alone is not enough — see @hot-labs/near-connect README).
 */
export function getNearConnector(): NearConnector {
  if (connectorInstance) return connectorInstance;

  const network = nearNetwork === "mainnet" ? "mainnet" : "testnet";
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  connectorInstance = new NearConnector({
    network,
    autoConnect: true,
    // Intear (`intear-wallet`) is in the default manifest — do not require
    // `signTransaction: true` or it will be filtered out.
    features: {
      signMessage: true,
      signAndSendTransaction: true,
    },
    footerBranding: {
      heading: "NearMeet",
      link: appUrl,
      linkText: "Need a NEAR wallet?",
    },
  });

  return connectorInstance;
}

export async function getConnectedNearWallet(): Promise<{
  wallet: NearWalletBase;
  accountId: string;
  publicKey?: string;
} | null> {
  const connector = getNearConnector();
  try {
    const { wallet, accounts } = await connector.getConnectedWallet();
    const account = accounts[0];
    if (!account?.accountId) return null;
    return {
      wallet,
      accountId: account.accountId,
      publicKey: account.publicKey,
    };
  } catch {
    return null;
  }
}

export function hexToUint8Array(hex: string): Uint8Array {
  const normalized = hex.startsWith("0x") ? hex.slice(2) : hex;
  if (normalized.length !== 64) {
    throw new Error("Invalid nonce length — expected 32 bytes");
  }
  const bytes = new Uint8Array(32);
  for (let i = 0; i < 32; i++) {
    bytes[i] = Number.parseInt(normalized.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}
