"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  Cloud,
  Cpu,
  Database,
  Flag,
  Globe,
  HardDrive,
  LayoutDashboard,
  ListOrdered,
  Rocket,
  Server,
  Settings,
  Wrench,
} from "lucide-react";

import { cn } from "@/lib/utils";

const opsNav = [
  { title: "Overview", href: "/dashboard/platform-operations", icon: LayoutDashboard },
  { title: "Infrastructure", href: "/dashboard/platform-operations/infrastructure", icon: Cloud },
  { title: "Regions", href: "/dashboard/platform-operations/regions", icon: Globe },
  { title: "Queues", href: "/dashboard/platform-operations/queues", icon: ListOrdered },
  { title: "Workers", href: "/dashboard/platform-operations/workers", icon: Cpu },
  { title: "Redis / Cache", href: "/dashboard/platform-operations/cache", icon: Database },
  { title: "Storage", href: "/dashboard/platform-operations/storage", icon: HardDrive },
  { title: "Monitoring", href: "/dashboard/platform-operations/monitoring", icon: Activity },
  { title: "Metrics", href: "/dashboard/platform-operations/metrics", icon: Server },
  { title: "Tracing", href: "/dashboard/platform-operations/tracing", icon: Activity },
  { title: "Incidents", href: "/dashboard/platform-operations/incidents", icon: AlertTriangle },
  { title: "Maintenance", href: "/dashboard/platform-operations/maintenance", icon: Wrench },
  { title: "Runtime Config", href: "/dashboard/platform-operations/runtime", icon: Settings },
  { title: "Feature Flags", href: "/dashboard/platform-operations/feature-flags", icon: Flag },
  { title: "Deployments", href: "/dashboard/platform-operations/deployments", icon: Rocket },
] as const;

export function PlatformOpsSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-56 shrink-0 border-r bg-muted/20 lg:block">
      <div className="p-4">
        <h2 className="text-sm font-semibold">Platform Operations</h2>
        <p className="text-xs text-muted-foreground">Cloud infrastructure</p>
      </div>
      <nav className="space-y-0.5 px-2 pb-4">
        {opsNav.map((item) => {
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
