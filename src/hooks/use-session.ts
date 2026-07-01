"use client";

import { useAuth } from "@/hooks/use-auth";

export function useSession() {
  const { session, isAuthenticated, isLoading, refresh, refetch } = useAuth();

  return {
    session,
    isAuthenticated,
    isLoading,
    refresh,
    refetch,
  };
}
