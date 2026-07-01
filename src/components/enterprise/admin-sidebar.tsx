"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Bell,
  Building2,
  Flag,
  Key,
  Layers,
  LayoutDashboard,
  Palette,
  Shield,
  Users,
  Webhook,
} from "lucide-react";

import { cn } from "@/lib/utils";

const adminNav = [
  { title: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
  { title: "Members", href: "/dashboard/admin/members", icon: Users },
  { title: "Departments", href: "/dashboard/admin/departments", icon: Building2 },
  { title: "Teams", href: "/dashboard/admin/teams", icon: Layers },
  { title: "Projects", href: "/dashboard/admin/projects", icon: Layers },
  { title: "Roles", href: "/dashboard/admin/roles", icon: Shield },
  { title: "Branding", href: "/dashboard/admin/branding", icon: Palette },
  { title: "Usage", href: "/dashboard/admin/usage", icon: BarChart3 },
  { title: "Audit Logs", href: "/dashboard/admin/audit", icon: Shield },
  { title: "API Tokens", href: "/dashboard/admin/api-tokens", icon: Key },
  { title: "Webhooks", href: "/dashboard/admin/webhooks", icon: Webhook },
  { title: "Feature Flags", href: "/dashboard/admin/feature-flags", icon: Flag },
  { title: "Announcements", href: "/dashboard/admin/announcements", icon: Bell },
] as const;

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-56 shrink-0 border-r bg-muted/20 lg:block">
      <div className="p-4">
        <h2 className="text-sm font-semibold">Administration</h2>
        <p className="text-xs text-muted-foreground">Organization settings</p>
      </div>
      <nav className="space-y-0.5 px-2 pb-4">
        {adminNav.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors",
                active ? "bg-primary text-primary-foreground" : "hover:bg-muted",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.title}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
