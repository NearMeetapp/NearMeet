"use client";

import { memo } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEmailPreferences } from "@/hooks/communication";
import { TimezoneSelector } from "@/components/communication/timezone-selector";
import { toast } from "@/lib/toast";

export const EmailPreferencesCard = memo(function EmailPreferencesCard() {
  const { data: prefs, update, isLoading } = useEmailPreferences();

  if (isLoading || !prefs) {
    return <Card variant="glass"><CardContent className="py-6 text-sm text-muted-foreground">Loading preferences…</CardContent></Card>;
  }

  const p = prefs as {
    receiveInvitations: boolean;
    receiveReminders: boolean;
    timezone: string;
    calendarProvider: string;
    digestEmails: boolean;
    marketingEmails: boolean;
  };

  const patch = (data: Record<string, unknown>) => {
    update.mutate(data, {
      onSuccess: () => toast.success("Preferences saved"),
      onError: (e) => toast.error(e instanceof Error ? e.message : "Save failed"),
    });
  };

  return (
    <Card variant="glass">
      <CardHeader>
        <CardTitle className="text-base">Email & calendar preferences</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <Label htmlFor="recv-inv">Receive invitations</Label>
          <Switch id="recv-inv" checked={p.receiveInvitations} onCheckedChange={(v) => patch({ receiveInvitations: v })} />
        </div>
        <div className="flex items-center justify-between">
          <Label htmlFor="recv-rem">Receive reminders</Label>
          <Switch id="recv-rem" checked={p.receiveReminders} onCheckedChange={(v) => patch({ receiveReminders: v })} />
        </div>
        <TimezoneSelector value={p.timezone} onChange={(timezone) => patch({ timezone })} />
        <div className="space-y-1">
          <Label>Preferred calendar</Label>
          <Select value={p.calendarProvider} onValueChange={(v) => patch({ calendarProvider: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="GOOGLE">Google Calendar</SelectItem>
              <SelectItem value="OUTLOOK">Outlook</SelectItem>
              <SelectItem value="APPLE">Apple Calendar</SelectItem>
              <SelectItem value="ICS">ICS download</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center justify-between opacity-70">
          <Label>Digest emails (placeholder)</Label>
          <Switch checked={p.digestEmails} onCheckedChange={(v) => patch({ digestEmails: v })} />
        </div>
      </CardContent>
    </Card>
  );
});

export const ReminderSettings = memo(function ReminderSettings() {
  return (
    <p className="text-sm text-muted-foreground">
      Default reminders: 24h, 1h, 30m, 15m, 5m before meeting. Configure when scheduling a meeting.
    </p>
  );
});
