"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";

import { WalletConnectButton } from "@/components/common/wallet-connect-button";
import { NetworkBadge } from "@/components/auth/network-badge";
import { ErrorState } from "@/components/common/error-state";
import { Spinner } from "@/components/common/spinner";
import { useWallet } from "@/hooks/use-wallet";
import { useAuth } from "@/hooks/use-auth";
import { fetchSession } from "@/lib/auth/client";

function statusCopy(status: string, step: "connect" | "sign" | "redirect") {
  if (step === "redirect") return "Taking you in…";
  if (status === "signing") return "Approve the signature in your wallet";
  if (status === "authenticating") return "Finishing sign-in…";
  if (status === "connecting") return "Complete the connection in your wallet popup";
  if (step === "sign") return "Preparing sign-in…";
  return null;
}

function safeRedirect(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/auth")) {
    return "/dashboard";
  }
  return value;
}

function AuthLoadingContent() {
  const searchParams = useSearchParams();
  const redirect = safeRedirect(searchParams.get("redirect"));

  const wallet = useWallet();
  const { isSessionAuthenticated, refetch } = useAuth();
  const [step, setStep] = useState<"connect" | "sign" | "redirect">("connect");
  const signingRef = useRef(false);
  const signInFailedRef = useRef(false);

  const busy =
    wallet.isConnecting ||
    step === "sign" ||
    step === "redirect" ||
    wallet.status === "signing" ||
    wallet.status === "authenticating";

  const helper = statusCopy(wallet.status, step);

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
      window.location.replace(redirect);
    } catch {
      signInFailedRef.current = true;
      signingRef.current = false;
    }
  }, [wallet, refetch, redirect]);

  useEffect(() => {
    if (isSessionAuthenticated) {
      window.location.replace(redirect);
    }
  }, [isSessionAuthenticated, redirect]);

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
        <h1 className="type-heading text-[1.5rem] sm:text-[1.75rem]">Connect your wallet</h1>
        <p className="type-body mt-2">Sign in with NEAR to access NearMeet</p>
      </div>

      <NetworkBadge network={wallet.network} />

      {wallet.accountId && (
        <p className="font-mono text-xs text-muted-foreground">{wallet.accountId}</p>
      )}

      {/* Idle / connect: one button. Busy: one spinner + one line of copy. */}
      {step === "connect" && !wallet.isConnected ? (
        <div className="flex w-full flex-col items-center gap-3">
          <WalletConnectButton
            connected={false}
            loading={wallet.isConnecting}
            onConnect={() => void handleConnect()}
            className="w-full"
          />
          {helper && wallet.isConnecting && (
            <p className="text-center text-sm text-muted-foreground">{helper}</p>
          )}
        </div>
      ) : busy ? (
        <div className="flex flex-col items-center gap-3 py-2" role="status" aria-live="polite">
          <Loader2 className="h-5 w-5 animate-spin text-[hsl(var(--near-brand))]" aria-hidden />
          <p className="text-center text-sm text-muted-foreground">{helper ?? "Working…"}</p>
        </div>
      ) : null}

      {wallet.isConnected && step === "sign" && wallet.status === "error" && (
        <WalletConnectButton
          connected
          accountId={wallet.accountId}
          loading={false}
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
