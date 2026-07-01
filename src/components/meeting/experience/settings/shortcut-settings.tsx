"use client";

import { memo } from "react";

import { MEETING_SHORTCUTS, formatShortcutKeys } from "@/utils/experience/keyboard-shortcuts";
import { Badge } from "@/components/ui/badge";

export const ShortcutSettings = memo(function ShortcutSettings() {
  const grouped = MEETING_SHORTCUTS.reduce<Record<string, typeof MEETING_SHORTCUTS>>(
    (acc, s) => {
      (acc[s.category] ??= []).push(s);
      return acc;
    },
    {},
  );

  return (
    <div className="space-y-6">
      {Object.entries(grouped).map(([category, shortcuts]) => (
        <section key={category} aria-labelledby={`shortcut-cat-${category}`}>
          <h3
            id={`shortcut-cat-${category}`}
            className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground"
          >
            {category}
          </h3>
          <ul className="space-y-2">
            {shortcuts.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-2 text-sm">
                <span>{s.label}</span>
                <Badge variant="outline" className="font-mono">
                  {formatShortcutKeys(s.keys)}
                </Badge>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
});
