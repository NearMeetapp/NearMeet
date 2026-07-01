"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { WalletStatus } from "@/components/auth/wallet-status";
import { useAuth } from "@/hooks/use-auth";

export default function AuthSuccessPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") ?? "/dashboard";
  const { isSessionAuthenticated, user } = useAuth();

  useEffect(() => {
    if (isSessionAuthenticated) {
      const timer = setTimeout(() => router.replace(redirect), 2000);
      return () => clearTimeout(timer);
    }
  }, [isSessionAuthenticated, redirect, router]);

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6 p-8">
      <CheckCircle2 className="h-16 w-16 text-green-500" aria-hidden="true" />
      <div className="text-center">
        <h1 className="text-2xl font-bold tracking-tight">Welcome to NearMeet</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {user?.walletAddress
            ? `Signed in as ${user.walletAddress}`
            : "Authentication successful"}
        </p>
      </div>
      <WalletStatus />
      <Button asChild className="w-full">
        <Link href={redirect}>Continue to dashboard</Link>
      </Button>
    </div>
  );
}
