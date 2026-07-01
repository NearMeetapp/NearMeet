"use client";

import * as React from "react";
import {
  Calendar,
  LayoutDashboard,
  LogIn,
  Plus,
  Search,
  Settings,
  User,
  Video,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const router = useRouter();

  const run = React.useCallback(
    (href: string) => {
      onOpenChange(false);
      router.push(href);
    },
    [onOpenChange, router],
  );

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="Type a command or search..." aria-label="Command search" />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Navigation">
          <CommandItem onSelect={() => run("/dashboard")}>
            <LayoutDashboard className="mr-2 h-4 w-4" />
            Dashboard
            <CommandShortcut>⌘D</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => run("/dashboard/meetings")}>
            <Video className="mr-2 h-4 w-4" />
            Meetings
          </CommandItem>
          <CommandItem onSelect={() => run("/dashboard/calendar")}>
            <Calendar className="mr-2 h-4 w-4" />
            Calendar
          </CommandItem>
          <CommandItem onSelect={() => run("/dashboard/analytics")}>
            <LayoutDashboard className="mr-2 h-4 w-4" />
            Analytics
          </CommandItem>
          <CommandItem onSelect={() => run("/dashboard/notifications")}>
            <Search className="mr-2 h-4 w-4" />
            Notifications
          </CommandItem>
          <CommandItem onSelect={() => run("/dashboard/workspace")}>
            <User className="mr-2 h-4 w-4" />
            Workspace
          </CommandItem>
          <CommandItem onSelect={() => run("/create-meeting")}>
            <Plus className="mr-2 h-4 w-4" />
            Create Meeting
            <CommandShortcut>⌘N</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => run("/join-meeting")}>
            <LogIn className="mr-2 h-4 w-4" />
            Join Meeting
            <CommandShortcut>⌘J</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => run("/history")}>
            <Calendar className="mr-2 h-4 w-4" />
            Meeting History
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Account">
          <CommandItem onSelect={() => run("/profile")}>
            <User className="mr-2 h-4 w-4" />
            Profile
          </CommandItem>
          <CommandItem onSelect={() => run("/settings")}>
            <Settings className="mr-2 h-4 w-4" />
            Settings
            <CommandShortcut>⌘,</CommandShortcut>
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Quick Actions">
          <CommandItem onSelect={() => run("/create-meeting?type=instant")}>
            <Video className="mr-2 h-4 w-4" />
            Start Instant Meeting
          </CommandItem>
          <CommandItem onSelect={() => run("/join-meeting")}>
            <Search className="mr-2 h-4 w-4" />
            Join by Code
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
