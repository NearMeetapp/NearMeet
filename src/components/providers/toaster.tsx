"use client";

import { Toaster as SonnerToaster } from "sonner";
import { useTheme } from "next-themes";

export interface ToasterProps {
  position?:
    "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right";
}

/** Sonner toaster — replaces shadcn toast entirely */
export function Toaster({ position = "bottom-right" }: ToasterProps) {
  const { resolvedTheme } = useTheme();

  return (
    <SonnerToaster
      theme={resolvedTheme as "light" | "dark" | "system"}
      position={position}
      closeButton
      richColors
      toastOptions={{
        classNames: {
          toast: "glass-card border-glass-border shadow-glass group",
          title: "text-foreground font-medium",
          description: "text-muted-foreground text-sm",
          actionButton: "bg-primary text-primary-foreground",
          cancelButton: "bg-muted text-muted-foreground",
          closeButton: "bg-background border-border text-foreground",
        },
      }}
    />
  );
}
