"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Menu, Search } from "lucide-react";

import { OrganizationSwitcher } from "@/components/enterprise/organization-switcher";
import { EnterpriseWorkspaceSwitcher } from "@/components/enterprise/workspace-switcher";
import { NotificationBell } from "@/components/dashboard/notification-bell";
import { SearchBar } from "@/components/dashboard/search-bar";
import { UserMenu } from "@/components/dashboard/user-menu";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { CommandPalette } from "@/components/common/command-palette";
import { breadcrumbLabels } from "@/config/navigation";
import { DashboardSidebar } from "./sidebar";

export function DashboardNavbar() {
  const pathname = usePathname();
  const [commandOpen, setCommandOpen] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCommandOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const segments = pathname.split("/").filter(Boolean);

  return (
    <>
      <header className="sticky top-0 z-40 flex h-14 items-center gap-2 overflow-x-auto border-b border-[#e8eaed] bg-white px-3 text-[#202124] dark:border-white/10 dark:bg-[#1e2420] dark:text-[#e8eaed] sm:gap-4 sm:px-4 lg:px-6">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0">
            <DashboardSidebar mobile onNavigate={() => setMobileOpen(false)} />
          </SheetContent>
        </Sheet>

        <Breadcrumb className="hidden md:flex">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/dashboard">Home</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            {segments.map((segment, i) => {
              const href = `/${segments.slice(0, i + 1).join("/")}`;
              const isLast = i === segments.length - 1;
              const label = breadcrumbLabels[segment] ?? segment;

              return (
                <React.Fragment key={href}>
                  <BreadcrumbSeparator>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </BreadcrumbSeparator>
                  <BreadcrumbItem>
                    {isLast ? (
                      <BreadcrumbPage>{label}</BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink asChild>
                        <Link href={href}>{label}</Link>
                      </BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                </React.Fragment>
              );
            })}
          </BreadcrumbList>
        </Breadcrumb>

        <div className="ml-auto flex items-center gap-2">
          <SearchBar onOpenCommand={() => setCommandOpen(true)} className="hidden sm:flex" />
          <Button
            variant="outline"
            size="sm"
            className="hidden h-8 gap-2 text-muted-foreground sm:flex md:hidden"
            onClick={() => setCommandOpen(true)}
            aria-label="Open search"
          >
            <Search className="h-4 w-4" />
            <span className="text-xs">⌘K</span>
          </Button>
          <OrganizationSwitcher className="hidden sm:flex" />
          <EnterpriseWorkspaceSwitcher />
          <NotificationBell />
          <ThemeToggle />
          <UserMenu />
        </div>
      </header>

      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
    </>
  );
}
