"use client";

import * as React from "react";
import { Copy, Link2, QrCode, Share2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { getAppBaseUrl } from "@/utils/app-url";

interface PersonalMeetingLinkWidgetProps {
  className?: string;
}

export function PersonalMeetingLinkWidget({ className }: PersonalMeetingLinkWidgetProps) {
  const { user } = useAuth();
  const [qrOpen, setQrOpen] = React.useState(false);

  const wallet = user?.walletAddress ?? "";
  const origin = getAppBaseUrl();
  const host = origin.replace(/^https?:\/\//, "");
  const link = wallet ? `${origin}/l/${wallet}` : "";
  const shortLink = wallet ? `${host}/l/${wallet.split(".")[0]}` : "";

  const copyLink = async () => {
    if (!link) return;
    await navigator.clipboard.writeText(link);
    toast.success("Meeting link copied");
  };

  const shareLink = async () => {
    if (!link) return;
    if (navigator.share) {
      await navigator.share({ title: "Join my NearMeet", url: link });
    } else {
      await copyLink();
    }
  };

  const qrUrl = link
    ? `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(link)}`
    : "";

  return (
    <Card variant="meeting" className={cn(className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Link2 className="h-4 w-4" />
          Personal Meeting Link
        </CardTitle>
        <CardDescription>Your permanent Google Meet-style link</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-lg border bg-background/50 p-3">
          <p className="font-mono text-sm font-medium">
            {shortLink || "Connect wallet to generate link"}
          </p>
          <p className="mt-1 truncate text-xs text-muted-foreground">{link}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={() => void copyLink()} disabled={!link}>
            <Copy className="mr-1.5 h-4 w-4" />
            Copy
          </Button>
          <Button size="sm" variant="outline" onClick={() => void shareLink()} disabled={!link}>
            <Share2 className="mr-1.5 h-4 w-4" />
            Share
          </Button>
          <Dialog open={qrOpen} onOpenChange={setQrOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline" disabled={!link}>
                <QrCode className="mr-1.5 h-4 w-4" />
                QR Code
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-sm">
              <DialogHeader>
                <DialogTitle>Meeting QR Code</DialogTitle>
                <DialogDescription>Scan to join instantly</DialogDescription>
              </DialogHeader>
              <div className="flex flex-col items-center gap-4 py-4">
                {qrUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={qrUrl}
                    alt="QR code for personal meeting link"
                    width={200}
                    height={200}
                  />
                )}
                <Input readOnly value={link} className="font-mono text-xs" />
                <Button size="sm" onClick={() => void copyLink()} className="w-full">
                  Copy Link
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardContent>
    </Card>
  );
}
