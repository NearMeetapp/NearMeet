"use client";

import { memo } from "react";
import { Keyboard } from "lucide-react";

import { ShortcutSettings } from "@/components/meeting/experience/settings/shortcut-settings";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useShortcutStore } from "@/stores/shortcut.store";

export const ShortcutDialog = memo(function ShortcutDialog() {
  const helpOpen = useShortcutStore((s) => s.helpOpen);
  const setHelpOpen = useShortcutStore((s) => s.setHelpOpen);

  return (
    <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
      <DialogContent className="max-w-md" aria-describedby="shortcut-help-desc">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Keyboard className="h-5 w-5" aria-hidden />
            Keyboard shortcuts
          </DialogTitle>
          <DialogDescription id="shortcut-help-desc">
            Press <kbd className="rounded border px-1">?</kbd> anytime to open this dialog.
          </DialogDescription>
        </DialogHeader>
        <ShortcutSettings />
      </DialogContent>
    </Dialog>
  );
});
