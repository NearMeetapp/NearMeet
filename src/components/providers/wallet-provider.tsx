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
import type { NearConnector, NearWalletBase } from "@hot-labs/near-connect";

import { mapWalletIdToProvider } from "@/lib/near/wallet-provider-map";
import { fetchNonce, logoutSession, verifySignature } from "@/lib/auth/client";
import { getNearConnector, hexToUint8Array } from "@/lib/near/connector";
import { nearNetwork } from "@/config/near";

export type WalletConnectionStatus =
  | "disconnected"
  | "connecting"
  | "connected"
  | "signing"
  | "authenticating"
  | "authenticated"
  | "error";

interface WalletAccount {
  accountId: string;
  publicKey?: string;
}

interface WalletContextValue {
  connector: NearConnector | null;
  account: WalletAccount | null;
  wallet: NearWalletBase | null;
  walletId: string | null;
  status: WalletConnectionStatus;
  error: string | null;
  network: string;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  signIn: () => Promise<void>;
  /** @deprecated wallet-selector removed — use `connector` */
  selector: null;
  /** @deprecated wallet-selector removed — connect() opens near-connect UI */
  modal: null;
}

const WalletContext = createContext<WalletContextValue | null>(null);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [connector, setConnector] = useState<NearConnector | null>(null);
  const [account, setAccount] = useState<WalletAccount | null>(null);
  const [wallet, setWallet] = useState<NearWalletBase | null>(null);
  const [walletId, setWalletId] = useState<string | null>(null);
  const [status, setStatus] = useState<WalletConnectionStatus>("disconnected");
  const [error, setError] = useState<string | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    let instance: NearConnector;

    try {
      instance = getNearConnector();
      setConnector(instance);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load NEAR Connect");
      setStatus("error");
      return;
    }

    const onSignIn = (payload: {
      accounts: Array<{ accountId: string; publicKey?: string }>;
      wallet: NearWalletBase;
    }) => {
      if (!mountedRef.current) return;
      const next = payload.accounts[0];
      if (!next?.accountId) return;
      setAccount({ accountId: next.accountId, publicKey: next.publicKey });
      setStatus((prev) => (prev === "authenticated" ? prev : "connected"));
      setWallet(payload.wallet);
      setWalletId(payload.wallet.manifest?.id ?? "near-connect");
    };

    const onSignOut = () => {
      if (!mountedRef.current) return;
      setAccount(null);
      setWallet(null);
      setWalletId(null);
      setStatus("disconnected");
    };

    instance.on("wallet:signIn", onSignIn);
    instance.on("wallet:signOut", onSignOut);

    void instance
      .getConnectedWallet()
      .then(({ wallet: w, accounts }) => {
        if (!mountedRef.current) return;
        const next = accounts[0];
        if (!next?.accountId) return;
        setAccount({ accountId: next.accountId, publicKey: next.publicKey });
        setWallet(w);
        setWalletId(w.manifest?.id ?? "near-connect");
        setStatus("connected");
      })
      .catch(() => undefined);

    return () => {
      mountedRef.current = false;
      instance.off("wallet:signIn", onSignIn);
      instance.off("wallet:signOut", onSignOut);
    };
  }, []);

  const connect = useCallback(async () => {
    const instance = connector ?? getNearConnector();
    if (!connector) setConnector(instance);

    setError(null);
    setStatus("connecting");
    try {
      const connectedWallet = await instance.connect();
      const accounts = await connectedWallet.getAccounts();
      const next = accounts[0];
      if (!next?.accountId) {
        throw new Error("No account returned from wallet");
      }
      setWallet(connectedWallet);
      setWalletId(connectedWallet.manifest?.id ?? "near-connect");
      setAccount({ accountId: next.accountId, publicKey: next.publicKey });
      setStatus("connected");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Wallet connection cancelled";
      setError(message);
      setStatus("error");
    }
  }, [connector]);

  const signIn = useCallback(async () => {
    if (!account) {
      setError("No wallet connected");
      setStatus("error");
      return;
    }

    try {
      setError(null);
      setStatus("signing");

      const instance = connector ?? getNearConnector();
      const activeWallet = wallet ?? (await instance.wallet());
      const provider = mapWalletIdToProvider(activeWallet.manifest?.id ?? "near-connect");

      const { nonce, message, recipient } = await fetchNonce(account.accountId, provider);
      const nonceBytes = hexToUint8Array(nonce);

      setStatus("authenticating");

      const signed = await activeWallet.signMessage({
        message,
        nonce: nonceBytes,
        recipient,
        network: nearNetwork === "mainnet" ? "mainnet" : "testnet",
      });

      if (!signed) {
        throw new Error("Signing was cancelled");
      }

      if (signed.accountId && signed.accountId !== account.accountId) {
        throw new Error("Signed account does not match connected wallet");
      }

      await verifySignature({
        walletAddress: signed.accountId || account.accountId,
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
  }, [account, connector, wallet]);

  const disconnect = useCallback(async () => {
    try {
      const instance = connector ?? getNearConnector();
      await instance.disconnect(wallet ?? undefined);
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
  }, [connector, wallet]);

  const value = useMemo<WalletContextValue>(
    () => ({
      connector,
      account,
      wallet,
      walletId,
      status,
      error,
      network: nearNetwork,
      connect,
      disconnect,
      signIn,
      selector: null,
      modal: null,
    }),
    [connector, account, wallet, walletId, status, error, connect, disconnect, signIn],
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
