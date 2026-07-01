"use client";

import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  onOpenCommand: () => void;
  className?: string;
}

export function SearchBar({ onOpenCommand, className }: SearchBarProps) {
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={onOpenCommand}
      className={cn(
        "h-8 w-56 justify-start gap-2 text-muted-foreground md:w-64",
        className,
      )}
      aria-label="Open global search"
    >
      <Search className="h-4 w-4 shrink-0" />
      <span className="flex-1 text-left text-xs">Search...</span>
      <kbd className="pointer-events-none hidden rounded border bg-muted px-1.5 font-mono text-[10px] sm:inline">
        ⌘K
      </kbd>
    </Button>
  );
}
