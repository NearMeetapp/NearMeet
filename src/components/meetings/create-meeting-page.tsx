"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Save } from "lucide-react";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { ErrorState } from "@/components/common/error-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MEETING_TEMPLATES } from "@/config/meeting-templates";
import { useCreateMeetingForm } from "@/hooks/forms/use-create-meeting-form";
import { useMeetingMutations } from "@/hooks/use-meeting";
import { toast } from "@/lib/toast";
import { createMeetingSchema, type CreateMeetingFormValues } from "@/lib/validations/meeting.schema";

import { MeetingBasicFields } from "./create-meeting/basic-fields";
import { MeetingPermissionsFields } from "./create-meeting/permissions-fields";
import { MeetingScheduleFields } from "./create-meeting/schedule-fields";
import { MeetingSecurityFields } from "./create-meeting/security-fields";
import { MeetingVisibilityFields } from "./create-meeting/visibility-fields";

export function CreateMeetingPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { createMeeting } = useMeetingMutations();
  const [error, setError] = React.useState<string | null>(null);

  const typeParam = searchParams.get("type") ?? "instant";
  const templateId = searchParams.get("template");
  const template = MEETING_TEMPLATES.find((t) => t.id === templateId);

  const form = useCreateMeetingForm({
    type: typeParam === "scheduled" ? "scheduled" : typeParam === "recurring" ? "recurring" : typeParam === "draft" ? "draft" : "instant",
    name: template ? template.name : "",
    description: template?.description,
    durationMin: template?.duration ?? 60,
    maxParticipants: template?.maxParticipants ?? 50,
    templateId: template?.id,
    permissions: template
      ? {
          allowChat: template.settings.chatEnabled,
          allowRecording: template.settings.recordingEnabled,
          allowScreenShare: true,
          allowCamera: true,
          allowMicrophone: true,
          allowAiSummary: true,
          allowAiTranscript: true,
          allowFileSharing: true,
          allowRename: true,
          allowEmojiReactions: true,
          allowRaiseHand: true,
          hostOnlyRecording: false,
          moderatorControls: true,
          muteOnEntry: false,
          cameraOffOnEntry: false,
          allowGuests: true,
        }
      : undefined,
    security: template
      ? {
          lobbyEnabled: template.settings.lobbyEnabled,
          waitingRoom: template.settings.lobbyEnabled,
          hostApproval: false,
          blockAnonymous: false,
          maxAttempts: 3,
          autoLock: false,
          autoEnd: false,
          expireMeeting: false,
        }
      : undefined,
  });

  const onSubmit = async (values: CreateMeetingFormValues, asDraft = false) => {
    setError(null);
    try {
      const parsed = createMeetingSchema.parse({ ...values, saveAsDraft: asDraft });
      const result = await createMeeting.mutateAsync(parsed);
      toast.success(asDraft ? "Draft saved" : "Meeting created");
      if (result.redirect) router.push(result.redirect);
    } catch (e) {
      const raw = e instanceof Error ? e.message : "Failed to create meeting";
      const msg =
        /Server Components render|digest property|Invalid environment variables/i.test(raw)
          ? "Server misconfigured. Check Vercel env: DATABASE_URL, JWT_SECRET (≥32 chars), LIVEKIT_URL (https://…), NEXT_PUBLIC_LIVEKIT_URL (wss://…), NEXT_PUBLIC_APP_URL."
          : raw;
      setError(msg);
      toast.error(msg);
    }
  };

  if (error && !createMeeting.isPending) {
    return <ErrorState message={error} onRetry={() => setError(null)} />;
  }

  return (
    <div className="page-container space-y-6 py-6 md:py-8">
      <DashboardHeader
        title="Create Meeting"
        description="Configure your meeting settings, security, and schedule"
      />

      <Form {...form}>
        <form onSubmit={form.handleSubmit((v) => onSubmit(v, false))}>
          <Tabs defaultValue="basic" className="space-y-6">
            <TabsList className="flex h-auto flex-wrap gap-1">
              <TabsTrigger value="basic">Basic</TabsTrigger>
              <TabsTrigger value="visibility">Visibility</TabsTrigger>
              <TabsTrigger value="security">Security</TabsTrigger>
              <TabsTrigger value="permissions">Permissions</TabsTrigger>
              <TabsTrigger value="schedule">Schedule</TabsTrigger>
            </TabsList>

            <Card variant="glass">
              <CardContent className="pt-6">
                <TabsContent value="basic" className="mt-0">
                  <MeetingBasicFields form={form} />
                </TabsContent>
                <TabsContent value="visibility" className="mt-0">
                  <MeetingVisibilityFields form={form} />
                </TabsContent>
                <TabsContent value="security" className="mt-0">
                  <MeetingSecurityFields form={form} />
                </TabsContent>
                <TabsContent value="permissions" className="mt-0">
                  <MeetingPermissionsFields form={form} />
                </TabsContent>
                <TabsContent value="schedule" className="mt-0">
                  <MeetingScheduleFields form={form} />
                </TabsContent>
              </CardContent>
            </Card>

            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={createMeeting.isPending}>
                {createMeeting.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                Create Meeting
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={createMeeting.isPending}
                onClick={form.handleSubmit((v) => onSubmit(v, true))}
              >
                <Save className="mr-2 h-4 w-4" />
                Save Draft
              </Button>
              <Button type="button" variant="ghost" onClick={() => router.back()}>
                Cancel
              </Button>
            </div>
          </Tabs>
        </form>
      </Form>
    </div>
  );
}
