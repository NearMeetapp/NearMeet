"use client";

import { memo } from "react";

export interface EmailPreviewProps {
  meetingTitle: string;
}

export const EmailPreview = memo(function EmailPreview({ meetingTitle }: EmailPreviewProps) {
  return (
    <div className="rounded-lg border bg-muted/30 p-4 text-sm" aria-label="Email preview">
      <p className="font-medium">Preview</p>
      <p className="mt-2 text-muted-foreground">Subject: Invitation: {meetingTitle}</p>
      <div className="mt-3 rounded-md bg-background p-3 shadow-sm">
        <p className="font-semibold text-primary">You&apos;re invited</p>
        <p className="mt-2">{meetingTitle}</p>
        <p className="mt-2 text-xs text-muted-foreground">Join button · RSVP · ICS attachment</p>
      </div>
    </div>
  );
});
