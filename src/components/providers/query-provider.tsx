"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useEffect, useState, type ReactNode } from "react";
import { createQueryClient } from "@/lib/react-query/query-client";

interface QueryProviderProps {
  children: ReactNode;
}

function DevBadgeOffset() {
  useEffect(() => {
    const lift = () => {
      document.querySelectorAll("nextjs-portal").forEach((portal) => {
        const badge = portal.shadowRoot?.getElementById("devtools-indicator");
        if (!badge) return;
        badge.style.bottom = "88px";
        badge.style.top = "auto";
        badge.style.left = "16px";
      });
    };

    lift();
    const observer = new MutationObserver(lift);
    observer.observe(document.documentElement, { childList: true, subtree: true });
    const timer = window.setInterval(lift, 250);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, []);

  return null;
}

export function QueryProvider({ children }: QueryProviderProps) {
  const [queryClient] = useState(() => createQueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {process.env.NODE_ENV === "development" && (
        <>
          <ReactQueryDevtools initialIsOpen={false} buttonPosition="top-left" />
          <DevBadgeOffset />
        </>
      )}
    </QueryClientProvider>
  );
}
