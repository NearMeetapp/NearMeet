"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Code2,
  Key,
  LayoutDashboard,
  Package,
  Plug,
  Webhook,
} from "lucide-react";

import { cn } from "@/lib/utils";

const links = [
  { href: "/dashboard/developer", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/developer/applications", label: "Applications", icon: Code2 },
  { href: "/dashboard/developer/oauth", label: "OAuth Apps", icon: Key },
  { href: "/dashboard/developer/api-keys", label: "API Keys", icon: Key },
  { href: "/dashboard/developer/webhooks", label: "Webhooks", icon: Webhook },
  { href: "/dashboard/developer/marketplace", label: "Marketplace", icon: Package },
  { href: "/dashboard/developer/integrations", label: "Integrations", icon: Plug },
  { href: "/dashboard/developer/docs", label: "API Docs", icon: BookOpen },
];

export function DeveloperSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-56 shrink-0 border-r border-border/60 md:block">
      <nav className="space-y-1 p-4">
        <p className="mb-3 px-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Developer Portal
        </p>
        {links.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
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
    </aside>
  );
}
