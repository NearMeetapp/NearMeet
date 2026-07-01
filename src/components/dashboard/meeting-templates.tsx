"use client";

import Link from "next/link";
import {
  Briefcase,
  GraduationCap,
  Megaphone,
  MessageCircleQuestion,
  Radio,
  Sunrise,
  UserCheck,
  Wrench,
  type LucideIcon,
} from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MEETING_TEMPLATES } from "@/config/meeting-templates";
import { cn } from "@/lib/utils";

const iconMap: Record<string, LucideIcon> = {
  Sunrise,
  UserCheck,
  Briefcase,
  Wrench,
  Megaphone,
  MessageCircleQuestion,
  GraduationCap,
  Radio,
};

interface MeetingTemplatesProps {
  className?: string;
}

export function MeetingTemplates({ className }: MeetingTemplatesProps) {
  return (
    <Card variant="glass" className={cn(className)}>
      <CardHeader>
        <CardTitle className="text-base">Meeting Templates</CardTitle>
        <CardDescription>Pre-configured settings for common meeting types</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {MEETING_TEMPLATES.map((template) => {
            const Icon = iconMap[template.icon] ?? Briefcase;
            return (
              <Link
                key={template.id}
                href={`/create-meeting?template=${template.id}`}
                className="group flex flex-col rounded-lg border p-4 transition-all hover:border-primary/50 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary/20">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="font-medium">{template.name}</p>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{template.description}</p>
                <p className="mt-2 text-[10px] text-muted-foreground">
                  {template.duration} min · up to {template.maxParticipants}
                </p>
              </Link>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
