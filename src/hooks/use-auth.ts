"use client";

import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { fetchSession, refreshAuthSession } from "@/lib/auth/client";
import { queryKeys } from "@/lib/react-query/query-keys";
import { useWallet } from "@/hooks/use-wallet";

import type { AuthSession } from "@/types/auth.types";

const SILENT_REFRESH_INTERVAL_MS = 10 * 60 * 1000;

export function useAuth() {
  const queryClient = useQueryClient();
  const wallet = useWallet();

  const sessionQuery = useQuery({
    queryKey: queryKeys.auth.session(),
    queryFn: fetchSession,
    staleTime: 60_000,
    retry: false,
  });

  const isSessionAuthenticated = sessionQuery.data?.authenticated === true;
  /** Server-verified session only — avoids redirect loops when wallet is connected without a cookie */
  const isAuthenticated = isSessionAuthenticated;
  const isWalletAuthenticated = wallet.isAuthenticated;

  const user = sessionQuery.data?.user ?? null;

  useEffect(() => {
    if (!sessionQuery.data?.authenticated) return;

    const interval = setInterval(() => {
      void refreshAuthSession()
        .then(() => queryClient.invalidateQueries({ queryKey: queryKeys.auth.all }))
        .catch(() => undefined);
    }, SILENT_REFRESH_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [sessionQuery.data?.authenticated, queryClient]);

  const logout = async () => {
    await wallet.disconnect();
    queryClient.setQueryData(queryKeys.auth.session(), { authenticated: false });
  };

  const refresh = async () => {
    try {
      const result = await refreshAuthSession();
      await queryClient.invalidateQueries({ queryKey: queryKeys.auth.all });
      return result;
    } catch {
      await logout();
      return null;
    }
  };

  return {
    user,
    isAuthenticated,
    isSessionAuthenticated,
    isWalletAuthenticated,
    isLoading: sessionQuery.isLoading,
    error: sessionQuery.error,
    session: user
      ? ({
          userId: user.id,
          walletAddress: user.walletAddress,
          displayName: user.displayName,
          profileImage: user.profileImage,
          network: user.network,
          sessionId: sessionQuery.data?.sessionId ?? "",
          iat: 0,
          exp: 0,
        } satisfies AuthSession)
      : null,
    logout,
    refresh,
    refetch: sessionQuery.refetch,
  };
}
