"use client";

import { Building2, Check, ChevronsUpDown, Plus, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  useOrganizations,
  useSwitchOrganization,
  useCreateOrganization,
} from "@/hooks/enterprise";
import { cn } from "@/lib/utils";

interface OrganizationSwitcherProps {
  className?: string;
}

export function OrganizationSwitcher({ className }: OrganizationSwitcherProps) {
  const { data: organizations, isLoading } = useOrganizations();
  const switchOrg = useSwitchOrganization();
  const createOrg = useCreateOrganization();

  const active = organizations?.find((o) => o.lastActiveAt) ?? organizations?.[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className={cn("h-8 gap-2", className)} aria-label="Switch organization">
          <Building2 className="h-4 w-4 shrink-0" />
          <span className="max-w-[140px] truncate text-xs">
            {isLoading ? "Loading..." : (active?.name ?? "Organization")}
          </span>
          <ChevronsUpDown className="h-3 w-3 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        <DropdownMenuLabel>Organizations</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {organizations?.map((org) => (
          <DropdownMenuItem
            key={org.id}
            onClick={() => switchOrg.mutate({ organizationId: org.id })}
            className="gap-2"
          >
            {org.isFavorite && <Star className="h-3 w-3 fill-amber-400 text-amber-400" />}
            <span className="flex-1 truncate">{org.name}</span>
            {active?.id === org.id && <Check className="h-4 w-4" />}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => createOrg.mutate({ name: "New Organization" })}
          disabled={createOrg.isPending}
        >
          <Plus className="mr-2 h-4 w-4" />
          Create organization
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
