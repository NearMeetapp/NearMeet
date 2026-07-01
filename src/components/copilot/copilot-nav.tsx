"use client";

import { Bot, History, Network, Search, Workflow } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const links = [
  { href: "/dashboard/copilot", label: "Chat", icon: Bot },
  { href: "/dashboard/copilot/knowledge", label: "Knowledge", icon: Search },
  { href: "/dashboard/copilot/workflows", label: "Workflows", icon: Workflow },
  { href: "/dashboard/copilot/graph", label: "Entity Graph", icon: Network },
  { href: "/dashboard/copilot/history", label: "History", icon: History },
];

export function CopilotNav() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-wrap gap-2 border-b border-border/60 pb-4">
      {links.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className={cn(
            "inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
            pathname === href
              ? "bg-primary/10 text-primary"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <Icon className="h-4 w-4" />
          {label}
        </Link>
      ))}
    </nav>
  );
}
