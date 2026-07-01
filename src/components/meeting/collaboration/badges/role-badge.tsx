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
  const variant = role === "host" ? "default" : role === "moderator" ? "secondary" : "outline";
  return (
    <Badge variant={variant} className={cn("text-[10px] font-normal", className)}>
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
