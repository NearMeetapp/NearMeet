"use client";

import { memo } from "react";

import { AccessibilitySettings } from "@/components/meeting/experience/settings/accessibility-settings";
import { AudioSettings } from "@/components/meeting/experience/settings/audio-settings";
import { DeviceSettings } from "@/components/meeting/experience/settings/device-settings";
import { SettingsField } from "@/components/meeting/experience/settings/settings-field";
import { SettingsSidebar } from "@/components/meeting/experience/settings/settings-sidebar";
import { ShortcutSettings } from "@/components/meeting/experience/settings/shortcut-settings";
import { VideoSettings } from "@/components/meeting/experience/settings/video-settings";
import { MeetingAbout } from "@/components/meeting/experience/meeting-about";
import { RecordingPanel } from "@/components/meeting/experience/recording/recording-panel";
import { NetworkPanel } from "@/components/meeting/experience/diagnostics/network-panel";
import { useMeetingStore } from "@/stores/meeting.store";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useMeetingSettings } from "@/hooks/meeting/experience/use-meeting-settings";
import { useSettingsStore } from "@/stores/settings.store";
import type { AppearanceTheme, SettingsTab } from "@/types/experience.types";
import { cn } from "@/lib/utils";

function GeneralSettingsPanel() {
  const isHost = useMeetingStore((s) => s.isHost);
  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Configure video, audio, and device preferences for this and future meetings. Changes are
        saved locally on this device.
      </p>
      {isHost && (
        <section aria-labelledby="recording-section">
          <h3 id="recording-section" className="mb-3 text-sm font-semibold">
            Recording
          </h3>
          <RecordingPanel />
        </section>
      )}
    </div>
  );
}

function AppearancePanel() {
  const patch = useSettingsStore((s) => s.patch);
  const appearance = useSettingsStore((s) => s.appearance);

  return (
    <SettingsField label="Theme">
      <Select
        value={appearance}
        onValueChange={(v) => patch({ appearance: v as AppearanceTheme })}
      >
        <SelectTrigger className="w-32" aria-label="Appearance theme">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="system">System</SelectItem>
          <SelectItem value="light">Light</SelectItem>
          <SelectItem value="dark">Dark</SelectItem>
        </SelectContent>
      </Select>
    </SettingsField>
  );
}

function NotificationsPanel() {
  const patch = useSettingsStore((s) => s.patch);
  const meetingNotifications = useSettingsStore((s) => s.meetingNotifications);
  const recordingNotifications = useSettingsStore((s) => s.recordingNotifications);

  return (
    <div className="space-y-2">
      <SettingsField label="Meeting notifications">
        <Switch
          checked={meetingNotifications}
          onCheckedChange={(v) => patch({ meetingNotifications: v })}
        />
      </SettingsField>
      <SettingsField label="Recording notifications">
        <Switch
          checked={recordingNotifications}
          onCheckedChange={(v) => patch({ recordingNotifications: v })}
        />
      </SettingsField>
    </div>
  );
}

const PANELS: Record<SettingsTab, React.ComponentType> = {
  general: GeneralSettingsPanel,
  video: VideoSettings,
  audio: AudioSettings,
  devices: DeviceSettings,
  appearance: AppearancePanel,
  notifications: NotificationsPanel,
  accessibility: AccessibilitySettings,
  shortcuts: ShortcutSettings,
  connection: NetworkPanel,
  about: MeetingAbout,
};

export const SettingsDialog = memo(function SettingsDialog() {
  const { isOpen, activeTab, closeSettings, setActiveTab } = useMeetingSettings();
  const Panel = PANELS[activeTab];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeSettings()}>
      <DialogContent
        className="flex max-h-[85vh] max-w-3xl flex-col gap-0 overflow-hidden p-0 sm:max-w-4xl"
        aria-describedby="settings-desc"
      >
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle>Meeting settings</DialogTitle>
          <DialogDescription id="settings-desc">
            Adjust media, accessibility, and connection preferences.
          </DialogDescription>
        </DialogHeader>
        <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
          <SettingsSidebar
            activeTab={activeTab}
            onTabChange={setActiveTab}
            className="shrink-0 border-b sm:w-52 sm:border-b-0 sm:border-r"
          />
          <div
            role="tabpanel"
            id={`settings-panel-${activeTab}`}
            aria-labelledby={`settings-tab-${activeTab}`}
            className={cn("min-h-0 flex-1 overflow-y-auto p-6")}
          >
            <Panel />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
});

export const MeetingSettings = SettingsDialog;
