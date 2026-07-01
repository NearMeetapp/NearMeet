"use client";

import { memo } from "react";
import {
  Accessibility,
  AudioLines,
  Bell,
  CircleHelp,
  Info,
  Monitor,
  Palette,
  Settings2,
  Video,
  Wifi,
} from "lucide-react";

import { cn } from "@/lib/utils";
import type { SettingsTab } from "@/types/experience.types";

const TABS: { id: SettingsTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "general", label: "General", icon: Settings2 },
  { id: "video", label: "Video", icon: Video },
  { id: "audio", label: "Audio", icon: AudioLines },
  { id: "devices", label: "Devices", icon: Monitor },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "accessibility", label: "Accessibility", icon: Accessibility },
  { id: "shortcuts", label: "Shortcuts", icon: CircleHelp },
  { id: "connection", label: "Connection", icon: Wifi },
  { id: "about", label: "About Meeting", icon: Info },
];

export interface SettingsSidebarProps {
  activeTab: SettingsTab;
  onTabChange: (tab: SettingsTab) => void;
  className?: string;
}

export const SettingsSidebar = memo(function SettingsSidebar({
  activeTab,
  onTabChange,
  className,
}: SettingsSidebarProps) {
  return (
    <nav
      className={cn("flex flex-col gap-0.5 p-2", className)}
      aria-label="Settings sections"
    >
      {TABS.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={activeTab === id}
          aria-controls={`settings-panel-${id}`}
          id={`settings-tab-${id}`}
          onClick={() => onTabChange(id)}
          className={cn(
            "flex items-center gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors",
            activeTab === id
              ? "bg-primary/10 font-medium text-primary"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <Icon className="h-4 w-4 shrink-0" aria-hidden />
          {label}
        </button>
      ))}
    </nav>
  );
});
