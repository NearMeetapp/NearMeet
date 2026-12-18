"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import * as React from "react";

import { BrandLogo } from "@/components/brand";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/features", label: "Product" },
  { href: "/verify", label: "Trust" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
];

export function MarketingNavbar() {
  const pathname = usePathname();
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#e5e5e5]/80 bg-white/80 backdrop-blur-xl dark:border-white/10 dark:bg-[#0a0a0a]/80">
      <div className="marketing-container flex h-[3.75rem] items-center justify-between">
        <BrandLogo href="/" variant="wordmark" surface="auto" priority />

        <nav className="hidden items-center gap-0.5 md:flex" aria-label="Main">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-lg px-3 py-2 text-[13.5px] font-medium transition-colors",
                pathname === link.href
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          {isAuthenticated ? (
            <Button
              asChild
              size="sm"
              className="hidden h-9 rounded-[8px] bg-[#171717] px-3.5 text-[13px] text-white hover:bg-black sm:inline-flex dark:bg-white dark:text-[#171717]"
            >
              <Link href="/dashboard">Dashboard</Link>
            </Button>
          ) : (
            <>
              <Link
                href="/auth/loading"
                className="hidden px-2.5 text-[13.5px] font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline"
              >
                Sign in
              </Link>
              <Button
                asChild
                size="sm"
                className="hidden h-9 rounded-[8px] bg-[#171717] px-3.5 text-[13px] font-medium text-white hover:bg-black sm:inline-flex dark:bg-[hsl(var(--near-brand))] dark:text-[#171717] dark:hover:brightness-95"
              >
                <Link href="/auth/loading?redirect=/create-meeting%3Ftype%3Dinstant">
                  Get started
                </Link>
              </Button>
            </>
          )}

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon-sm" aria-label="Open menu" className="rounded-lg">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle className="text-left">
                  <BrandLogo href={null} variant="wordmark" surface="auto" />
                </SheetTitle>
              </SheetHeader>
              <nav className="mt-6 flex flex-col gap-0.5">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "rounded-lg px-3 py-2.5 text-[14px] font-medium",
                      pathname === link.href ? "bg-muted" : "hover:bg-muted/60",
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
                {!isAuthenticated && (
                  <Link
                    href="/auth/loading"
                    onClick={() => setOpen(false)}
                    className="mt-4 rounded-[10px] bg-[#171717] px-3 py-2.5 text-center text-[14px] font-medium text-white dark:bg-[hsl(var(--near-brand))] dark:text-[#171717]"
                  >
                    Get started
                  </Link>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
