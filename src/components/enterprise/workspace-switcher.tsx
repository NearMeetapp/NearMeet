"use client";

import { Building2, Check, ChevronsUpDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useActiveOrganization, useWorkspaces, useSwitchOrganization } from "@/hooks/enterprise";
import { useWorkspaceQuery } from "@/hooks/queries/use-workspace-query";
import { cn } from "@/lib/utils";

interface WorkspaceSwitcherProps {
  className?: string;
}

export function EnterpriseWorkspaceSwitcher({ className }: WorkspaceSwitcherProps) {
  const { organizationId } = useActiveOrganization();
  const { data: workspaces } = useWorkspaces(organizationId);
  const { data: current } = useWorkspaceQuery();
  const switchOrg = useSwitchOrganization();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={cn("hidden h-8 gap-2 md:flex", className)}
          aria-label="Switch workspace"
        >
          <Building2 className="h-4 w-4 shrink-0" />
          <span className="max-w-[120px] truncate text-xs">{current?.name ?? "Workspace"}</span>
          <ChevronsUpDown className="h-3 w-3 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {workspaces?.map((ws) => (
          <DropdownMenuItem
            key={ws.id}
            onClick={() => organizationId && switchOrg.mutate({ organizationId, workspaceId: ws.id })}
          >
            {ws.name}
            {current?.id === ws.id && <Check className="ml-auto h-4 w-4" />}
          </DropdownMenuItem>
        ))}
        {!workspaces?.length && (
          <DropdownMenuItem disabled>No workspaces</DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
