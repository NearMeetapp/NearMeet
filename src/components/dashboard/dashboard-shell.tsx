"use client";

import { DashboardNavbar } from "@/components/dashboard/navbar";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/stores/ui.store";

interface DashboardShellProps {
  children: React.ReactNode;
}

export function DashboardShell({ children }: DashboardShellProps) {
  const sidebarCollapsed = useUIStore((s) => s.sidebarCollapsed);

  return (
    <div className="flex min-h-screen bg-background">
      <div className="hidden lg:block">
        <div className="fixed inset-y-0 left-0 z-30">
          <DashboardSidebar />
        </div>
      </div>

      <div
        className={cn(
          "flex min-h-screen flex-1 flex-col transition-all duration-300",
          sidebarCollapsed ? "lg:pl-[68px]" : "lg:pl-64",
        )}
      >
        <DashboardNavbar />
        <main id="main-content" className="flex-1 overflow-auto" tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  );
}
