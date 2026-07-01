"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";

import { useAuth } from "@/hooks/use-auth";

interface UseProtectedRouteOptions {
  redirectTo?: string;
  enabled?: boolean;
}

export function useProtectedRoute(options: UseProtectedRouteOptions = {}) {
  const { redirectTo = "/auth/loading", enabled = true } = options;
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!enabled || isLoading) return;

    if (!isAuthenticated) {
      const url = `${redirectTo}?redirect=${encodeURIComponent(pathname)}`;
      router.replace(url);
    }
  }, [enabled, isAuthenticated, isLoading, redirectTo, pathname, router]);

  return { isAuthenticated, isLoading };
}
