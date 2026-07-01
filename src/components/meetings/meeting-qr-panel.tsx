"use client";

import * as React from "react";
import { Download, Printer, Share2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/lib/toast";

interface MeetingQrPanelProps {
  meetingId: string;
  expanded?: boolean;
}

export function MeetingQrPanel({ meetingId, expanded = false }: MeetingQrPanelProps) {
  const { data, isLoading } = useQuery({
    queryKey: ["meeting-qr", meetingId],
    queryFn: async () => {
      const res = await fetch(`/api/meetings/${meetingId}/qr?size=256`);
      if (!res.ok) throw new Error("Failed to generate QR");
      const json = (await res.json()) as { data: { qrUrl: string; targetUrl: string; meetingCode: string } };
      return json.data;
    },
  });

  const share = async () => {
    if (!data) return;
    if (navigator.share) {
      await navigator.share({ title: "Join NearMeet", url: data.targetUrl });
    } else {
      await navigator.clipboard.writeText(data.targetUrl);
      toast.success("Link copied");
    }
  };

  const printQr = () => window.print();

  if (isLoading) return <Skeleton className={expanded ? "h-80 w-full" : "h-48 w-full"} />;

  return (
    <Card variant="glass">
      <CardHeader>
        <CardTitle className="text-base">QR Code</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4">
        {data?.qrUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={data.qrUrl}
            alt={`QR code for meeting ${data.meetingCode}`}
            width={expanded ? 256 : 160}
            height={expanded ? 256 : 160}
            className="rounded-lg border"
          />
        )}
        <p className="break-all text-center font-mono text-xs text-muted-foreground">{data?.targetUrl}</p>
        <div className="flex flex-wrap gap-2">
          {data?.qrUrl && (
            <Button variant="outline" size="sm" asChild>
              <a href={data.qrUrl} download={`meeting-${data.meetingCode}-qr.png`}>
                <Download className="mr-1 h-4 w-4" /> Download
              </a>
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={printQr}>
            <Printer className="mr-1 h-4 w-4" /> Print
          </Button>
          <Button variant="outline" size="sm" onClick={() => void share()}>
            <Share2 className="mr-1 h-4 w-4" /> Share
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
