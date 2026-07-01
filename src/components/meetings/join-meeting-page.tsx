"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";

import { JoinMeetingCard } from "@/components/meeting/join-meeting-card";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { useJoinMeetingForm } from "@/hooks/forms/use-join-meeting-form";
import { joinMeetingAction } from "@/actions/meeting.actions";
import { toast } from "@/lib/toast";

export function JoinMeetingPageContent() {
  const searchParams = useSearchParams();
  const [loading, setLoading] = React.useState(false);
  const form = useJoinMeetingForm({
    code: searchParams.get("code") ?? searchParams.get("invite") ?? "",
  });

  const code = form.watch("code");
  const password = form.watch("password");

  const handleJoin = async () => {
    setLoading(true);
    try {
      await joinMeetingAction({ code, password });
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Failed to join";
      toast.error(msg);
      setLoading(false);
    }
  };

  return (
    <div className="page-container flex min-h-[60vh] flex-col items-center justify-center py-8">
      <DashboardHeader
        title="Join Meeting"
        description="Enter your meeting code to join"
        className="mb-8 text-center"
      />
      <JoinMeetingCard
        code={code}
        password={password ?? ""}
        onCodeChange={(v) => form.setValue("code", v, { shouldValidate: true })}
        onPasswordChange={(v) => form.setValue("password", v)}
        onJoin={() => void handleJoin()}
        loading={loading}
        requiresPassword={false}
        status="waiting"
      />
    </div>
  );
}
