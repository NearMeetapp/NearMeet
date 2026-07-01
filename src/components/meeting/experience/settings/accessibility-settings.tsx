"use client";

import { memo } from "react";

import { SettingsField } from "@/components/meeting/experience/settings/settings-field";
import { Switch } from "@/components/ui/switch";
import { useSettingsStore } from "@/stores/settings.store";

export const AccessibilitySettings = memo(function AccessibilitySettings() {
  const patch = useSettingsStore((s) => s.patch);
  const reduceMotion = useSettingsStore((s) => s.reduceMotion);
  const highContrast = useSettingsStore((s) => s.highContrast);
  const captionsEnabled = useSettingsStore((s) => s.captionsEnabled);

  return (
    <div className="space-y-2">
      <SettingsField
        label="Reduce motion"
        description="Minimize animations and transitions"
      >
        <Switch
          checked={reduceMotion}
          onCheckedChange={(v) => patch({ reduceMotion: v })}
          aria-label="Reduce motion"
        />
      </SettingsField>

      <SettingsField label="High contrast" description="Increase contrast for readability">
        <Switch
          checked={highContrast}
          onCheckedChange={(v) => patch({ highContrast: v })}
          aria-label="High contrast"
        />
      </SettingsField>

      <SettingsField
        label="Live captions"
        description="Show captions overlay (placeholder — no AI yet)"
      >
        <Switch
          checked={captionsEnabled}
          onCheckedChange={(v) => patch({ captionsEnabled: v })}
          aria-label="Enable captions"
        />
      </SettingsField>

      <p className="pt-2 text-xs text-muted-foreground">
        NearMeet supports keyboard navigation throughout the meeting room. Press{" "}
        <kbd className="rounded border px-1">?</kbd> for shortcuts.
      </p>
    </div>
  );
});
