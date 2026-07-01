"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { WalletSelector } from "@near-wallet-selector/core";
import type { WalletSelectorModal } from "@near-wallet-selector/modal-ui";
import type { Account, Wallet } from "@near-wallet-selector/core";

import { initWalletSelector } from "@/lib/near/wallet-selector";
import { mapWalletIdToProvider } from "@/lib/near/wallet-provider-map";
import { fetchNonce, logoutSession, verifySignature } from "@/lib/auth/client";
import { nearNetwork } from "@/config/near";

export type WalletConnectionStatus =
  | "disconnected"
  | "connecting"
  | "connected"
  | "signing"
  | "authenticating"
  | "authenticated"
  | "error";

interface WalletContextValue {
  selector: WalletSelector | null;
  modal: WalletSelectorModal | null;
  account: Account | null;
  wallet: Wallet | null;
  walletId: string | null;
  status: WalletConnectionStatus;
  error: string | null;
  network: string;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  signIn: () => Promise<void>;
}

const WalletContext = createContext<WalletContextValue | null>(null);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [selector, setSelector] = useState<WalletSelector | null>(null);
  const [modal, setModal] = useState<WalletSelectorModal | null>(null);
  const [account, setAccount] = useState<Account | null>(null);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [walletId, setWalletId] = useState<string | null>(null);
  const [status, setStatus] = useState<WalletConnectionStatus>("disconnected");
  const [error, setError] = useState<string | null>(null);
  const initRef = useRef(false);

  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;

    void initWalletSelector().then(({ selector: s, modal: m }) => {
      setSelector(s);
      setModal(m);

      const state = s.store.getState();
      const activeAccount = state.accounts[0] ?? null;
      setAccount(activeAccount);

      const activeWallet = state.selectedWalletId
        ? s.wallet(state.selectedWalletId)
        : null;
      void activeWallet?.then(setWallet);
      setWalletId(state.selectedWalletId ?? null);

      s.store.observable.subscribe((storeState) => {
        setAccount(storeState.accounts[0] ?? null);
        setWalletId(storeState.selectedWalletId ?? null);
        if (storeState.selectedWalletId) {
          void s.wallet(storeState.selectedWalletId).then(setWallet);
        } else {
          setWallet(null);
        }
      });
    });
  }, []);

  const connect = useCallback(async () => {
    if (!modal) {
      setError("Wallet selector not initialized");
      setStatus("error");
      return;
    }

    setError(null);
    setStatus("connecting");
    modal.show();
  }, [modal]);

  const signIn = useCallback(async () => {
    if (!selector || !account) {
      setError("No wallet connected");
      setStatus("error");
      return;
    }

    try {
      setError(null);
      setStatus("signing");

      const activeWallet = await selector.wallet();
      const state = selector.store.getState();
      const currentWalletId = state.selectedWalletId ?? "my-near-wallet";
      const provider = mapWalletIdToProvider(currentWalletId);

      const { nonce, message, recipient } = await fetchNonce(account.accountId, provider);

      const nonceBuffer = Buffer.from(nonce, "hex");

      if (!activeWallet.signMessage) {
        throw new Error("This wallet does not support message signing");
      }

      setStatus("authenticating");

      const signed = await activeWallet.signMessage({
        message,
        nonce: nonceBuffer,
        recipient,
      });

      if (!signed) {
        throw new Error("Signing was cancelled");
      }

      if (signed.accountId !== account.accountId) {
        throw new Error("Signed account does not match connected wallet");
      }

      await verifySignature({
        walletAddress: signed.accountId,
        signature: signed.signature,
        publicKey: signed.publicKey,
        nonce,
        provider,
      });

      setStatus("authenticated");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Authentication failed";
      setError(message);
      setStatus("error");
      throw err;
    }
  }, [selector, account]);

  const disconnect = useCallback(async () => {
    try {
      if (wallet) {
        await wallet.signOut();
      }
      await logoutSession();
    } catch {
      // Best-effort logout
    } finally {
      setAccount(null);
      setWallet(null);
      setWalletId(null);
      setStatus("disconnected");
      setError(null);
    }
  }, [wallet]);

  const value = useMemo<WalletContextValue>(
    () => ({
      selector,
      modal,
      account,
      wallet,
      walletId,
      status,
      error,
      network: nearNetwork,
      connect,
      disconnect,
      signIn,
    }),
    [selector, modal, account, wallet, walletId, status, error, connect, disconnect, signIn],
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWalletContext(): WalletContextValue {
  const ctx = useContext(WalletContext);
  if (!ctx) {
    throw new Error("useWalletContext must be used within WalletProvider");
  }
  return ctx;
}
