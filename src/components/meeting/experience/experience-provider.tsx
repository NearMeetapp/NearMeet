"use client";

import { memo } from "react";
import dynamic from "next/dynamic";

import { useKeyboardShortcuts } from "@/hooks/meeting/experience/use-keyboard-shortcuts";
import { useMeetingDiagnostics } from "@/hooks/meeting/experience/use-meeting-diagnostics";
import { useSettingsStore } from "@/stores/settings.store";
import { RecordingBanner } from "@/components/meeting/experience/recording/recording-banner";
import { CaptionOverlay } from "@/components/meeting/experience/captions/captions-panel";
import { ShortcutDialog } from "@/components/meeting/experience/shortcut-dialog";
import { BrowserSupportWarning } from "@/components/meeting/experience/browser-support-warning";
import { MeetingQualityCard } from "@/components/meeting/experience/diagnostics/meeting-quality-card";
import { cn } from "@/lib/utils";

const SettingsDialog = dynamic(
  () =>
    import("@/components/meeting/experience/settings/settings-dialog").then((m) => ({
      default: m.SettingsDialog,
    })),
  { ssr: false },
);

export interface ExperienceProviderProps {
  children: React.ReactNode;
  className?: string;
}

export const ExperienceProvider = memo(function ExperienceProvider({
  children,
  className,
}: ExperienceProviderProps) {
  useKeyboardShortcuts();
  useMeetingDiagnostics();

  const reduceMotion = useSettingsStore((s) => s.reduceMotion);
  const highContrast = useSettingsStore((s) => s.highContrast);

  return (
    <div
      className={cn(highContrast && "contrast-more", className)}
      data-reduce-motion={reduceMotion || undefined}
    >
      <a
        href="#meeting-main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-background focus:px-3 focus:py-2 focus:shadow"
      >
        Skip to meeting content
      </a>
      <BrowserSupportWarning className="mx-4 mt-2 shrink-0" />
      <MeetingQualityCard className="mx-4 shrink-0" />
      <div id="meeting-main">{children}</div>
      <RecordingBanner />
      <CaptionOverlay />
      <ShortcutDialog />
      <SettingsDialog />
    </div>
  );
});
