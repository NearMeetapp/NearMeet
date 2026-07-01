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
import { useWorkspaceQuery } from "@/hooks/queries/use-workspace-query";
import { cn } from "@/lib/utils";

interface WorkspaceSwitcherProps {
  className?: string;
}

export function WorkspaceSwitcher({ className }: WorkspaceSwitcherProps) {
  const { data: workspace, isLoading } = useWorkspaceQuery();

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
          <span className="max-w-[120px] truncate text-xs">
            {isLoading ? "Loading..." : (workspace?.name ?? "Personal")}
          </span>
          <ChevronsUpDown className="h-3 w-3 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled={!workspace}>
          <Building2 className="mr-2 h-4 w-4" />
          {workspace?.name ?? "Personal Workspace"}
          <Check className="ml-auto h-4 w-4" />
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled>Create workspace — coming soon</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
