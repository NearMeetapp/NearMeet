"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CreditCard, Gauge, History, Users } from "lucide-react";

import { cn } from "@/lib/utils";

const billingNav = [
  { title: "Subscription", href: "/dashboard/billing", icon: CreditCard },
  { title: "Usage", href: "/dashboard/billing/usage", icon: Gauge },
  { title: "Invoices", href: "/dashboard/billing/invoices", icon: History },
  { title: "Seats", href: "/dashboard/billing/seats", icon: Users },
] as const;

export default function BillingLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <aside className="hidden w-48 shrink-0 border-r bg-muted/20 lg:block">
        <div className="p-4">
          <h2 className="text-sm font-semibold">Billing</h2>
          <p className="text-xs text-muted-foreground">Subscription & usage</p>
        </div>
        <nav className="space-y-0.5 px-2 pb-4">
          {billingNav.map((item) => {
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
      <div className="flex-1 p-6">{children}</div>
    </div>
  );
}
