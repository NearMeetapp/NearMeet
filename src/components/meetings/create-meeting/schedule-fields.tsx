"use client";

import type { UseFormReturn } from "react-hook-form";

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import type { CreateMeetingFormValues } from "@/lib/validations/meeting.schema";

interface Props {
  form: UseFormReturn<CreateMeetingFormValues>;
}

export function MeetingScheduleFields({ form }: Props) {
  const type = form.watch("type");

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <FormField
        control={form.control}
        name="timezone"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Timezone</FormLabel>
            <FormControl>
              <Input {...field} />
            </FormControl>
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="durationMin"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Duration (minutes)</FormLabel>
            <FormControl>
              <Input type="number" min={5} max={480} {...field} />
            </FormControl>
          </FormItem>
        )}
      />
      {(type === "scheduled" || type === "recurring") && (
        <FormField
          control={form.control}
          name="scheduledAt"
          render={({ field }) => (
            <FormItem className="md:col-span-2">
              <FormLabel>Date & Time</FormLabel>
              <FormControl>
                <Input
                  type="datetime-local"
                  onChange={(e) => field.onChange(e.target.value ? new Date(e.target.value) : undefined)}
                  value={
                    field.value instanceof Date
                      ? field.value.toISOString().slice(0, 16)
                      : field.value
                        ? new Date(field.value).toISOString().slice(0, 16)
                        : ""
                  }
                />
              </FormControl>
            </FormItem>
          )}
        />
      )}
      {type === "recurring" && (
        <>
          <FormField
            control={form.control}
            name="recurrence"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Recurrence</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select pattern" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="biweekly">Biweekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="recurrenceOccurrences"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Occurrences</FormLabel>
                <FormControl>
                  <Input type="number" min={1} {...field} />
                </FormControl>
              </FormItem>
            )}
          />
        </>
      )}
      <FormField
        control={form.control}
        name="emailReminder"
        render={({ field }) => (
          <FormItem className="flex items-center justify-between rounded-lg border p-4">
            <div>
              <FormLabel>Email Reminder</FormLabel>
              <FormDescription>Send email before meeting starts</FormDescription>
            </div>
            <FormControl>
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            </FormControl>
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="pushReminder"
        render={({ field }) => (
          <FormItem className="flex items-center justify-between rounded-lg border p-4">
            <div>
              <FormLabel>Push Reminder</FormLabel>
            </div>
            <FormControl>
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            </FormControl>
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="sendCalendarInvite"
        render={({ field }) => (
          <FormItem className="flex items-center justify-between rounded-lg border p-4 md:col-span-2">
            <div>
              <FormLabel>Calendar Invite</FormLabel>
              <FormDescription>Google Calendar and Outlook sync coming soon</FormDescription>
            </div>
            <FormControl>
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            </FormControl>
          </FormItem>
        )}
      />
    </div>
  );
}
