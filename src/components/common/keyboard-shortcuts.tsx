"use client";

import * as React from "react";
import { CommandPalette } from "@/components/common/command-palette";

export interface KeyboardShortcutsProps {
  children?: React.ReactNode;
}

const SHORTCUTS = [
  { keys: ["⌘", "K"], action: "Open command palette" },
  { keys: ["⌘", "D"], action: "Go to dashboard" },
  { keys: ["⌘", "N"], action: "Create meeting" },
  { keys: ["⌘", "J"], action: "Join meeting" },
  { keys: ["⌘", "M"], action: "Toggle microphone" },
  { keys: ["⌘", "E"], action: "Toggle camera" },
  { keys: ["⌘", "Shift", "S"], action: "Share screen" },
];

export function KeyboardShortcutsProvider({ children }: KeyboardShortcutsProps) {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <>
      {children}
      <CommandPalette open={open} onOpenChange={setOpen} />
    </>
  );
}

export function KeyboardShortcutsList({ className }: { className?: string }) {
  return (
    <dl className={className}>
      {SHORTCUTS.map((shortcut) => (
        <div key={shortcut.action} className="flex items-center justify-between py-2">
          <dt className="text-sm text-muted-foreground">{shortcut.action}</dt>
          <dd className="flex gap-1">
            {shortcut.keys.map((key) => (
              <kbd key={key} className="rounded border bg-muted px-2 py-0.5 font-mono text-xs">
                {key}
              </kbd>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export { SHORTCUTS };
