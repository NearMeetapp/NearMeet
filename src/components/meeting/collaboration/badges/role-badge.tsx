"use client";

import { memo } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ParticipantPanelRole } from "@/types/collaboration.types";

export interface RoleBadgeProps {
  role: ParticipantPanelRole;
  className?: string;
}

const labels: Record<ParticipantPanelRole, string> = {
  host: "Host",
  moderator: "Moderator",
  participant: "Participant",
  guest: "Guest",
  viewer: "Viewer",
};

export const RoleBadge = memo(function RoleBadge({ role, className }: RoleBadgeProps) {
  if (role === "host") {
    return <span className={cn("meeting-host-badge", className)}>{labels[role]}</span>;
  }
  const variant = role === "moderator" ? "secondary" : "outline";
  return (
    <Badge
      variant={variant}
      className={cn(
        "rounded-[6px] border-white/10 text-[10px] font-medium tracking-[-0.01em]",
        className,
      )}
    >
      {labels[role]}
    </Badge>
  );
});

export const HostBadge = memo(function HostBadge(props: Omit<RoleBadgeProps, "role">) {
  return <RoleBadge role="host" {...props} />;
});

export const ModeratorBadge = memo(function ModeratorBadge(props: Omit<RoleBadgeProps, "role">) {
  return <RoleBadge role="moderator" {...props} />;
});
