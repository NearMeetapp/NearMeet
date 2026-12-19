"use client";

import Link from "next/link";
import { Calendar, Copy, LogIn, Video } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { getAppBaseUrl } from "@/utils/app-url";

interface QuickActionsProps {
  className?: string;
}

export function QuickActions({ className }: QuickActionsProps) {
  const { user } = useAuth();
  const personalLink = user?.walletAddress ? `${getAppBaseUrl()}/l/${user.walletAddress}` : "";

  const copyLink = async () => {
    if (!personalLink) return;
    await navigator.clipboard.writeText(personalLink);
    toast.success("Personal meeting link copied");
  };

  const actions = [
    {
      label: "New meeting",
      icon: Video,
      href: "/create-meeting?type=instant",
      variant: "default" as const,
    },
    {
      label: "Schedule",
      icon: Calendar,
      href: "/create-meeting?type=scheduled",
      variant: "outline" as const,
    },
    {
      label: "Join",
      icon: LogIn,
      href: "/join-meeting",
      variant: "outline" as const,
    },
    {
      label: "Copy link",
      icon: Copy,
      onClick: copyLink,
      variant: "outline" as const,
    },
  ];

  return (
    <div className={cn("flex flex-wrap gap-3", className)}>
      {actions.map((action) => {
        const Icon = action.icon;
        if (action.href) {
          return (
            <Button key={action.label} variant={action.variant} asChild>
              <Link href={action.href}>
                <Icon className="h-4 w-4" />
                {action.label}
              </Link>
            </Button>
          );
        }
        return (
          <Button key={action.label} variant={action.variant} onClick={action.onClick}>
            <Icon className="h-4 w-4" />
            {action.label}
          </Button>
        );
      })}
    </div>
  );
}
