"use client";

import { memo } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { SettingsField } from "@/components/meeting/experience/settings/settings-field";
import { useSettingsStore } from "@/stores/settings.store";

export const CaptionSettings = memo(function CaptionSettings() {
  const patch = useSettingsStore((s) => s.patch);
  const captionsEnabled = useSettingsStore((s) => s.captionsEnabled);
  const captionLanguage = useSettingsStore((s) => s.captionLanguage);

  return (
    <div className="space-y-4">
      <SettingsField label="Enable captions" description="Placeholder — AI transcription not yet available">
        <Switch
          checked={captionsEnabled}
          onCheckedChange={(v) => patch({ captionsEnabled: v })}
          aria-label="Enable captions"
        />
      </SettingsField>
      <SettingsField label="Language">
        <Select value={captionLanguage} onValueChange={(v) => patch({ captionLanguage: v })}>
          <SelectTrigger className="w-32" aria-label="Caption language">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="en">English</SelectItem>
            <SelectItem value="es">Spanish</SelectItem>
            <SelectItem value="fr">French</SelectItem>
            <SelectItem value="de">German</SelectItem>
          </SelectContent>
        </Select>
      </SettingsField>
    </div>
  );
});

export const CaptionsPanel = memo(function CaptionsPanel() {
  return (
    <div className="space-y-4">
      <CaptionSettings />
      <p className="text-xs text-muted-foreground">
        Live captions require AI integration (Step 12+). Settings are saved for when the feature
        launches.
      </p>
    </div>
  );
});

export const CaptionOverlay = memo(function CaptionOverlay() {
  const captionsEnabled = useSettingsStore((s) => s.captionsEnabled);

  if (!captionsEnabled) return null;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-24 z-30 flex justify-center px-4"
      role="region"
      aria-label="Live captions"
      aria-live="polite"
    >
      <div className="max-w-2xl rounded-lg bg-black/75 px-4 py-2 text-center text-sm text-white">
        Captions will appear here when AI transcription is enabled.
      </div>
    </div>
  );
});
