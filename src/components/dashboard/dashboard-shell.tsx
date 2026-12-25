"use client";

import { usePathname } from "next/navigation";

import { DashboardNavbar } from "@/components/dashboard/navbar";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/stores/ui.store";

interface DashboardShellProps {
  children: React.ReactNode;
}

export function DashboardShell({ children }: DashboardShellProps) {
  const pathname = usePathname();
  const sidebarCollapsed = useUIStore((s) => s.sidebarCollapsed);

  if (pathname === "/dashboard") {
    return (
      <div className="min-h-screen bg-white text-[#202124] dark:bg-[#202124] dark:text-[#e8eaed]">
        <main id="main-content" className="min-h-screen" tabIndex={-1}>
          {children}
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-white text-[#202124] dark:bg-[#202124] dark:text-[#e8eaed]">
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
