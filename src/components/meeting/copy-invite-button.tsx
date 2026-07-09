"use client";

import { Check, Copy, Link2 } from "lucide-react";
import * as React from "react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { notify } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { buildMeetingUrl } from "@/utils/meeting-code";
import { resolveMeetingShareUrl } from "@/utils/meeting-share-url";

export interface CopyInviteButtonProps extends ButtonProps {
  meetingCode: string;
  meetingName?: string;
}

export function CopyInviteButton({
  meetingCode,
  meetingName,
  variant = "outline",
  size = "default",
  className,
  children,
  ...props
}: CopyInviteButtonProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    const url = resolveMeetingShareUrl(buildMeetingUrl(meetingCode));
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      notify.success("Invite link copied", {
        description: meetingName ?? meetingCode,
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      notify.error("Failed to copy link");
    }
  };

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleCopy}
      aria-label={copied ? "Copied invite link" : "Copy invite link"}
      className={cn(className)}
      {...props}
    >
      {copied ? (
        <Check className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Link2 className="h-4 w-4" aria-hidden="true" />
      )}
      {children ?? (copied ? "Copied!" : "Copy Invite")}
      <Copy className="sr-only" />
    </Button>
  );
}
