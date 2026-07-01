"use client";

import type { Path, UseFormReturn } from "react-hook-form";

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import type { CreateMeetingFormValues } from "@/lib/validations/meeting.schema";

interface Props {
  form: UseFormReturn<CreateMeetingFormValues>;
}

const PERMISSIONS: Array<{ name: Path<CreateMeetingFormValues>; label: string }> = [
  { name: "permissions.allowChat", label: "Allow Chat" },
  { name: "permissions.allowScreenShare", label: "Allow Screen Share" },
  { name: "permissions.allowCamera", label: "Allow Camera" },
  { name: "permissions.allowMicrophone", label: "Allow Microphone" },
  { name: "permissions.allowRecording", label: "Allow Recording" },
  { name: "permissions.allowAiSummary", label: "Allow AI Summary" },
  { name: "permissions.allowAiTranscript", label: "Allow AI Transcript" },
  { name: "permissions.allowFileSharing", label: "Allow File Sharing" },
  { name: "permissions.allowRename", label: "Allow Rename" },
  { name: "permissions.allowEmojiReactions", label: "Allow Emoji Reactions" },
  { name: "permissions.allowRaiseHand", label: "Allow Raise Hand" },
  { name: "permissions.hostOnlyRecording", label: "Host Only Recording" },
  { name: "permissions.moderatorControls", label: "Moderator Controls" },
  { name: "permissions.muteOnEntry", label: "Mute on Entry" },
  { name: "permissions.cameraOffOnEntry", label: "Camera Off on Entry" },
  { name: "permissions.allowGuests", label: "Allow Guests" },
];

export function MeetingPermissionsFields({ form }: Props) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {PERMISSIONS.map(({ name, label }) => (
        <FormField
          key={name}
          control={form.control}
          name={name}
          render={({ field }) => (
            <FormItem className="flex items-center justify-between rounded-lg border p-3">
              <FormLabel className="font-normal">{label}</FormLabel>
              <FormControl>
                <Switch checked={!!field.value} onCheckedChange={field.onChange} />
              </FormControl>
            </FormItem>
          )}
        />
      ))}
    </div>
  );
}
