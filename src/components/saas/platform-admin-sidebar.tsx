"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BarChart3,
  Bell,
  Building2,
  CreditCard,
  Flag,
  Globe,
  LayoutDashboard,
  Package,
  Server,
  Users,
  Webhook,
} from "lucide-react";

import { cn } from "@/lib/utils";

const platformAdminNav = [
  { title: "Overview", href: "/dashboard/platform-admin", icon: LayoutDashboard },
  { title: "Organizations", href: "/dashboard/platform-admin/organizations", icon: Building2 },
  { title: "Subscriptions", href: "/dashboard/platform-admin/subscriptions", icon: CreditCard },
  { title: "Revenue", href: "/dashboard/platform-admin/revenue", icon: BarChart3 },
  { title: "Usage", href: "/dashboard/platform-admin/usage", icon: Activity },
  { title: "System Health", href: "/dashboard/platform-admin/health", icon: Server },
  { title: "Feature Flags", href: "/dashboard/platform-admin/feature-flags", icon: Flag },
  { title: "API Usage", href: "/dashboard/platform-admin/api-usage", icon: Globe },
  { title: "Webhooks", href: "/dashboard/platform-admin/webhooks", icon: Webhook },
  { title: "Marketplace", href: "/dashboard/platform-admin/marketplace", icon: Package },
  { title: "Developer Apps", href: "/dashboard/platform-admin/developer-apps", icon: Users },
  { title: "Announcements", href: "/dashboard/platform-admin/announcements", icon: Bell },
] as const;

export function PlatformAdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-56 shrink-0 border-r bg-muted/20 lg:block">
      <div className="p-4">
        <h2 className="text-sm font-semibold">Platform Admin</h2>
        <p className="text-xs text-muted-foreground">SaaS operations</p>
      </div>
      <nav className="space-y-0.5 px-2 pb-4">
        {platformAdminNav.map((item) => {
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
