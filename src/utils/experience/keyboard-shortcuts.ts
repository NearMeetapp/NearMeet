import type { ShortcutDefinition } from "@/types/experience.types";

export const MEETING_SHORTCUTS: ShortcutDefinition[] = [
  { id: "toggle-mic", keys: "M", label: "Toggle microphone", category: "media" },
  { id: "toggle-camera", keys: "V", label: "Toggle camera", category: "media" },
  { id: "screen-share", keys: "S", label: "Toggle screen share", category: "media" },
  { id: "open-chat", keys: "C", label: "Open chat", category: "navigation" },
  { id: "participants", keys: "P", label: "Open participants", category: "navigation" },
  { id: "raise-hand", keys: "R", label: "Raise / lower hand", category: "meeting" },
  { id: "fullscreen", keys: "F", label: "Toggle fullscreen", category: "meeting" },
  { id: "recording", keys: "Ctrl+Shift+R", label: "Toggle recording (host)", category: "meeting" },
  { id: "close-dialog", keys: "Esc", label: "Close dialog", category: "navigation" },
  { id: "help", keys: "?", label: "Keyboard shortcuts", category: "navigation" },
];

export function formatShortcutKeys(keys: string): string {
  return keys.replace("Ctrl", "⌃").replace("Shift", "⇧");
}
