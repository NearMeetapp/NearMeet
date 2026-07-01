"use client";

import { memo } from "react";
import { Apple, Calendar, Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useCalendar } from "@/hooks/communication";

export interface CalendarButtonsProps {
  meetingId: string;
  className?: string;
}

export const CalendarButtons = memo(function CalendarButtons({ meetingId, className }: CalendarButtonsProps) {
  const { openGoogle, openOutlook, downloadApple } = useCalendar(meetingId);

  return (
    <div className={`flex flex-wrap gap-2 ${className ?? ""}`}>
      <Button type="button" variant="outline" size="sm" onClick={() => openGoogle.mutate()} disabled={openGoogle.isPending}>
        <Calendar className="mr-1 h-4 w-4" aria-hidden />
        Google
      </Button>
      <Button type="button" variant="outline" size="sm" onClick={() => openOutlook.mutate()} disabled={openOutlook.isPending}>
        <Calendar className="mr-1 h-4 w-4" aria-hidden />
        Outlook
      </Button>
      <Button type="button" variant="outline" size="sm" onClick={downloadApple}>
        <Apple className="mr-1 h-4 w-4" aria-hidden />
        Apple / ICS
      </Button>
      <Button type="button" variant="outline" size="sm" asChild>
        <a href={`/api/meetings/${meetingId}/ics`} download>
          <Download className="mr-1 h-4 w-4" aria-hidden />
          Download ICS
        </a>
      </Button>
    </div>
  );
});

export const CalendarExportDialog = CalendarButtons;
