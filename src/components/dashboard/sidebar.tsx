"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Bell,
  Bot,
  Building2,
  Calendar,
  ChevronLeft,
  CreditCard,
  Globe,
  LayoutDashboard,
  LogIn,
  Plus,
  Settings,
  Shield,
  Server,
  Sparkles,
  Code2,
  User,
  Video,
  type LucideIcon,
} from "lucide-react";

import { BrandLogo } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { getDashboardNav, dashboardQuickNav } from "@/config/navigation";
import { useUIStore } from "@/stores/ui.store";
import { cn } from "@/lib/utils";

const iconMap: Record<string, LucideIcon> = {
  LayoutDashboard,
  Video,
  Calendar,
  BarChart3,
  Bot,
  Bell,
  Building2,
  User,
  Settings,
  Plus,
  LogIn,
  Shield,
  Sparkles,
  Code2,
  CreditCard,
  Globe,
  Server,
};

interface DashboardSidebarProps {
  mobile?: boolean;
  onNavigate?: () => void;
}

export function DashboardSidebar({ mobile = false, onNavigate }: DashboardSidebarProps) {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar } = useUIStore();
  const collapsed = !mobile && sidebarCollapsed;

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);

  const NavLink = ({ href, title, icon }: { href: string; title: string; icon: string }) => {
    const Icon = iconMap[icon] ?? LayoutDashboard;
    const active = isActive(href);

    const link = (
      <Link
        href={href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
          active
            ? "bg-sidebar-accent text-sidebar-accent-foreground"
            : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground",
          collapsed && "justify-center px-2",
        )}
      >
        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
        {!collapsed && <span>{title}</span>}
      </Link>
    );

    if (collapsed) {
      return (
        <Tooltip>
          <TooltipTrigger asChild>{link}</TooltipTrigger>
          <TooltipContent side="right">{title}</TooltipContent>
        </Tooltip>
      );
    }

    return link;
  };

  const visibleNav = getDashboardNav();

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          "flex h-full flex-col border-r bg-sidebar text-sidebar-foreground transition-all duration-300",
          collapsed ? "w-[68px]" : "w-64",
          mobile && "w-full border-r-0",
        )}
        aria-label="Dashboard navigation"
      >
        <div className={cn("flex h-14 items-center border-b px-4", collapsed && "justify-center px-2")}>
          <BrandLogo
            href="/dashboard"
            variant={collapsed ? "mark" : "wordmark"}
            surface="auto"
            className={cn(collapsed && "justify-center")}
          />
          {!mobile && (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={toggleSidebar}
              className={cn("ml-auto", collapsed && "ml-0")}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              <ChevronLeft className={cn("h-4 w-4 transition-transform", collapsed && "rotate-180")} />
            </Button>
          )}
        </div>

        <ScrollArea className="flex-1 px-3 py-4">
          <nav className="space-y-1" aria-label="Main">
            {visibleNav.map((item) => (
              <NavLink key={item.href} href={item.href} title={item.title} icon={item.icon} />
            ))}
          </nav>

          {!collapsed && (
            <>
              <Separator className="my-4" />
              <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Quick Actions
              </p>
              <nav className="space-y-1" aria-label="Quick actions">
                {dashboardQuickNav.map((item) => (
                  <NavLink key={item.href} href={item.href} title={item.title} icon={item.icon} />
                ))}
              </nav>
            </>
          )}
        </ScrollArea>
      </aside>
    </TooltipProvider>
  );
}
