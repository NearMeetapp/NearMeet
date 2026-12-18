"use client";

import { useWalletContext } from "@/components/providers/wallet-provider";

export function useWallet() {
  const ctx = useWalletContext();

  return {
    accountId: ctx.account?.accountId ?? null,
    publicKey: ctx.account?.publicKey ?? null,
    walletId: ctx.walletId,
    network: ctx.network,
    status: ctx.status,
    error: ctx.error,
    isConnected: !!ctx.account,
    isAuthenticated: ctx.status === "authenticated",
    isConnecting:
      ctx.status === "connecting" ||
      ctx.status === "signing" ||
      ctx.status === "authenticating",
    connect: ctx.connect,
    disconnect: ctx.disconnect,
    signIn: ctx.signIn,
    connector: ctx.connector,
    wallet: ctx.wallet,
    /** @deprecated use `connector` / `wallet` — wallet-selector removed */
    selector: ctx.selector,
    /** @deprecated connect() opens near-connect UI */
    modal: ctx.modal,
  };
}

/** @deprecated Use useWallet instead */
export const useNearWallet = useWallet;
