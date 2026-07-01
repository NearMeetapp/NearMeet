"use client";

import type { ReactNode } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { KeyboardShortcutsProvider } from "@/components/common/keyboard-shortcuts";
import { WalletProvider } from "./wallet-provider";
import { QueryProvider } from "./query-provider";
import { ThemeProvider } from "./theme-provider";
import { Toaster } from "./toaster";

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ThemeProvider>
      <QueryProvider>
        <WalletProvider>
          <TooltipProvider delayDuration={200}>
            <KeyboardShortcutsProvider>
              {children}
              <Toaster />
            </KeyboardShortcutsProvider>
          </TooltipProvider>
        </WalletProvider>
      </QueryProvider>
    </ThemeProvider>
  );
}
