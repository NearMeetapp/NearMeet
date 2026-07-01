"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { WalletConnectButton } from "@/components/common/wallet-connect-button";
import { ConnectionStatus } from "@/components/auth/connection-status";
import { WalletStatus } from "@/components/auth/wallet-status";
import { ErrorState } from "@/components/common/error-state";
import { Spinner } from "@/components/common/spinner";
import { useWallet } from "@/hooks/use-wallet";
import { useAuth } from "@/hooks/use-auth";
import { fetchSession } from "@/lib/auth/client";

function AuthLoadingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") ?? "/dashboard";

  const wallet = useWallet();
  const { isSessionAuthenticated, refetch } = useAuth();
  const [step, setStep] = useState<"connect" | "sign" | "redirect">("connect");
  const signingRef = useRef(false);
  const signInFailedRef = useRef(false);

  const handleConnect = useCallback(async () => {
    signInFailedRef.current = false;
    await wallet.connect();
  }, [wallet]);

  const handleSignIn = useCallback(async () => {
    if (signingRef.current || signInFailedRef.current) return;
    signingRef.current = true;
    try {
      await wallet.signIn();
      await refetch();
      const session = await fetchSession();
      if (!session.authenticated) {
        throw new Error(
          "Sign-in succeeded but no session cookie was set. Ensure the database is running and migrations are applied.",
        );
      }
      signInFailedRef.current = false;
      setStep("redirect");
      router.replace(redirect);
    } catch {
      signInFailedRef.current = true;
      signingRef.current = false;
    }
  }, [wallet, refetch, router, redirect]);

  // Only redirect when the server session cookie is valid (matches middleware)
  useEffect(() => {
    if (isSessionAuthenticated) {
      router.replace(redirect);
    }
  }, [isSessionAuthenticated, redirect, router]);

  useEffect(() => {
    if (wallet.isConnected && step === "connect" && !isSessionAuthenticated) {
      setStep("sign");
    }
  }, [wallet.isConnected, step, isSessionAuthenticated]);

  useEffect(() => {
    if (
      step === "sign" &&
      wallet.isConnected &&
      !isSessionAuthenticated &&
      !signingRef.current &&
      !signInFailedRef.current &&
      wallet.status !== "error"
    ) {
      void handleSignIn();
    }
  }, [step, wallet.isConnected, isSessionAuthenticated, wallet.status, handleSignIn]);

  if (wallet.error && wallet.status === "error") {
    return (
      <ErrorState
        title="Authentication failed"
        message={wallet.error}
        onRetry={() => {
          signInFailedRef.current = false;
          signingRef.current = false;
          window.location.reload();
        }}
      />
    );
  }

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6 p-8">
      <div className="text-center">
        <h1 className="text-2xl font-bold tracking-tight">Connect your wallet</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Sign in with your NEAR wallet to access NearMeet
        </p>
      </div>

      <WalletStatus className="w-full items-center" />

      {step === "connect" && !wallet.isConnected && (
        <WalletConnectButton
          connected={false}
          loading={wallet.isConnecting}
          onConnect={() => void handleConnect()}
          className="w-full"
        />
      )}

      {(wallet.isConnecting || step === "sign") && (
        <div className="flex flex-col items-center gap-3">
          <ConnectionStatus status={wallet.status} />
          <p className="text-center text-sm text-muted-foreground">
            {wallet.status === "signing"
              ? "Please sign the message in your wallet"
              : "Complete the connection in your wallet popup"}
          </p>
        </div>
      )}

      {wallet.isConnected && step === "sign" && wallet.status === "error" && (
        <WalletConnectButton
          connected
          accountId={wallet.accountId}
          loading={wallet.isConnecting}
          onConnect={() => {
            signInFailedRef.current = false;
            void handleSignIn();
          }}
          className="w-full"
        />
      )}
    </div>
  );
}

export default function AuthLoadingPage() {
  return (
    <Suspense fallback={<Spinner className="mx-auto" />}>
      <AuthLoadingContent />
    </Suspense>
  );
}
