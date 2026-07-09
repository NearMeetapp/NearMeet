"use client";

import * as React from "react";
import Link from "next/link";
import {
  Archive,
  Calendar,
  Play,
  Trash2,
} from "lucide-react";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { BlockchainSection, OnChainBadge } from "@/components/blockchain";
import { ActivityTimeline } from "@/components/dashboard/activity-timeline";
import {
  CalendarButtons,
  DeliveryStatusTable,
  InvitationDialog,
  MeetingAttendanceCard,
} from "@/components/communication";
import { ErrorState } from "@/components/common/error-state";
import { LoadingState } from "@/components/common/loading-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MeetingInvitationsPanel } from "@/components/meetings/meeting-invitations-panel";
import { MeetingQrPanel } from "@/components/meetings/meeting-qr-panel";
import { useActivityQuery } from "@/hooks/queries/use-activity-query";
import { useMeeting, useMeetingMutations } from "@/hooks/use-meeting";
import { toast } from "@/lib/toast";
import { formatDateTime } from "@/utils/date";
import { getPrimaryMeetingShareUrl, resolveMeetingDetailShareUrls } from "@/utils/meeting-share-url";

interface MeetingDetailsPageContentProps {
  meetingId: string;
}

export function MeetingDetailsPageContent({ meetingId }: MeetingDetailsPageContentProps) {
  const { data: meeting, isLoading, isError, refetch } = useMeeting(meetingId);
  const { data: activity = [] } = useActivityQuery(10);
  const { duplicateMeeting, cancelMeeting, archiveMeeting, deleteMeeting, publishDraft } =
    useMeetingMutations();

  const copyLink = async () => {
    if (!meeting) return;
    await navigator.clipboard.writeText(getPrimaryMeetingShareUrl(meeting));
    toast.success("Link copied");
  };

  if (isLoading) return <LoadingState variant="card" rows={4} className="page-container py-8" />;
  if (isError || !meeting) {
    return (
      <div className="page-container py-8">
        <ErrorState message="Meeting not found" onRetry={() => void refetch()} />
      </div>
    );
  }

  const shareUrls = resolveMeetingDetailShareUrls(meeting);

  return (
    <div className="page-container space-y-6 py-6 md:py-8">
      <DashboardHeader
        title={meeting.name}
        description={meeting.description ?? undefined}
        actions={
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">{meeting.status}</Badge>
            <Badge variant="outline">{meeting.code}</Badge>
            {meeting.onChain && (
              <OnChainBadge
                verified={meeting.onChain.isVerified}
                status={meeting.onChain.verificationStatus}
              />
            )}
            <InvitationDialog meetingId={meeting.id} meetingTitle={meeting.name} />
            {meeting.status === "DRAFT" && (
              <Button size="sm" onClick={() => publishDraft.mutate(meeting.id)}>
                Publish Draft
              </Button>
            )}
            <Button size="sm" asChild>
              <Link href={`/dashboard/meetings/${meeting.id}/checklist`}>
                <Play className="mr-1 h-4 w-4" />
                Start Meeting
              </Link>
            </Button>
          </div>
        }
      />

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={() => void copyLink()}>
          Copy Link
        </Button>
        <Button variant="outline" size="sm" onClick={() => duplicateMeeting.mutate(meeting.id)}>
          Duplicate
        </Button>
        <Button variant="outline" size="sm" asChild>
          <a href={`/api/meetings/${meeting.id}/ics`} download>
            <Calendar className="mr-1 h-4 w-4" /> Export ICS
          </a>
        </Button>
        <CalendarButtons meetingId={meeting.id} />
        <Button variant="outline" size="sm" onClick={() => cancelMeeting.mutate(meeting.id)}>
          Cancel
        </Button>
        <Button variant="outline" size="sm" onClick={() => archiveMeeting.mutate(meeting.id)}>
          <Archive className="mr-1 h-4 w-4" /> Archive
        </Button>
        <Button variant="destructive" size="sm" onClick={() => deleteMeeting.mutate(meeting.id)}>
          <Trash2 className="mr-1 h-4 w-4" /> Delete
        </Button>
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="invitations">Invitations</TabsTrigger>
          <TabsTrigger value="qr">QR Code</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
          <TabsTrigger value="blockchain">Blockchain</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card variant="glass">
              <CardHeader><CardTitle className="text-base">Meeting Info</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p><span className="text-muted-foreground">URL:</span> {shareUrls.meetingUrl}</p>
                {shareUrls.vanityUrl && <p><span className="text-muted-foreground">Vanity:</span> {shareUrls.vanityUrl}</p>}
                <p><span className="text-muted-foreground">Host:</span> {meeting.hostName ?? meeting.hostWallet}</p>
                <p><span className="text-muted-foreground">Visibility:</span> {meeting.visibilityMode}</p>
                <p><span className="text-muted-foreground">Participants:</span> {meeting.participantCount} / {meeting.maxParticipants}</p>
                {meeting.scheduledAt && (
                  <p><span className="text-muted-foreground">Scheduled:</span> {formatDateTime(meeting.scheduledAt)}</p>
                )}
              </CardContent>
            </Card>
            <MeetingQrPanel meetingId={meeting.id} />
          </div>
        </TabsContent>

        <TabsContent value="invitations" className="mt-6 space-y-6">
          <MeetingInvitationsPanel meetingId={meeting.id} />
          <DeliveryStatusTable meetingId={meeting.id} />
          <MeetingAttendanceCard meetingId={meeting.id} />
        </TabsContent>

        <TabsContent value="qr" className="mt-6">
          <MeetingQrPanel meetingId={meeting.id} expanded />
        </TabsContent>

        <TabsContent value="settings" className="mt-6">
          <Card variant="glass">
            <CardHeader><CardTitle className="text-base">Permissions & Security</CardTitle></CardHeader>
            <CardContent className="grid gap-2 text-sm sm:grid-cols-2">
              {Object.entries(meeting.settings).map(([key, value]) => (
                <p key={key}>
                  <span className="text-muted-foreground capitalize">{key.replace(/([A-Z])/g, " $1")}:</span>{" "}
                  {String(value)}
                </p>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="blockchain" className="mt-6">
          <BlockchainSection
            meetingId={meeting.id}
            hostWallet={meeting.hostWallet}
            onChain={meeting.onChain}
            onSynced={() => void refetch()}
          />
        </TabsContent>

        <TabsContent value="activity" className="mt-6">
          <Card variant="glass">
            <CardContent className="pt-6">
              <ActivityTimeline items={activity} limit={15} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
