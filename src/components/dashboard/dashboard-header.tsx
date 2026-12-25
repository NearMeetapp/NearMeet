"use client";

import { cn } from "@/lib/utils";

interface DashboardHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
}

export function DashboardHeader({ title, description, actions, className }: DashboardHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      <div>
        <h1 className="text-[28px] font-normal tracking-tight text-[#202124] dark:text-[#e8eaed]">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-sm text-[#444746] dark:text-[#c4c7c5]">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
