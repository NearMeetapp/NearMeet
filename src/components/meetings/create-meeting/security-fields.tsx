"use client";

import type { Path, UseFormReturn } from "react-hook-form";

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import type { CreateMeetingFormValues } from "@/lib/validations/meeting.schema";

interface Props {
  form: UseFormReturn<CreateMeetingFormValues>;
}

function SecuritySwitch({
  form,
  name,
  label,
  description,
}: {
  form: UseFormReturn<CreateMeetingFormValues>;
  name: Path<CreateMeetingFormValues>;
  label: string;
  description?: string;
}) {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex items-center justify-between rounded-lg border p-4">
          <div>
            <FormLabel>{label}</FormLabel>
            {description && <FormDescription>{description}</FormDescription>}
          </div>
          <FormControl>
            <Switch checked={!!field.value} onCheckedChange={field.onChange} />
          </FormControl>
        </FormItem>
      )}
    />
  );
}

export function MeetingSecurityFields({ form }: Props) {
  return (
    <div className="space-y-4">
      <SecuritySwitch
        form={form}
        name="security.lobbyEnabled"
        label="Lobby"
        description="Require host to admit participants"
      />
      <SecuritySwitch form={form} name="security.waitingRoom" label="Waiting Room" />
      <SecuritySwitch form={form} name="security.hostApproval" label="Host Approval" />
      <SecuritySwitch form={form} name="security.blockAnonymous" label="Block Anonymous Users" />
      <SecuritySwitch form={form} name="security.autoLock" label="Auto Lock Meeting" />
      <SecuritySwitch form={form} name="security.autoEnd" label="Auto End Meeting" />
      <SecuritySwitch form={form} name="security.expireMeeting" label="Expire Meeting" />
      <FormField
        control={form.control}
        name="security.maxAttempts"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Maximum Join Attempts</FormLabel>
            <FormControl>
              <Input type="number" min={1} max={10} {...field} />
            </FormControl>
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="expiresAt"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Expiration Date</FormLabel>
            <FormControl>
              <Input
                type="datetime-local"
                {...field}
                value={field.value ? String(field.value).slice(0, 16) : ""}
              />
            </FormControl>
          </FormItem>
        )}
      />
    </div>
  );
}
