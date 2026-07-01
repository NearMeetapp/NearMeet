"use client";

import type { UseFormReturn } from "react-hook-form";

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { CreateMeetingFormValues } from "@/lib/validations/meeting.schema";

interface Props {
  form: UseFormReturn<CreateMeetingFormValues>;
}

export function MeetingVisibilityFields({ form }: Props) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <FormField
        control={form.control}
        name="visibilityMode"
        render={({ field }) => (
          <FormItem className="md:col-span-2">
            <FormLabel>Visibility</FormLabel>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="PUBLIC">Public</SelectItem>
                <SelectItem value="PRIVATE">Private</SelectItem>
                <SelectItem value="WORKSPACE">Workspace Only</SelectItem>
                <SelectItem value="PASSWORD">Password Protected</SelectItem>
                <SelectItem value="INVITE_ONLY">Invite Only</SelectItem>
                <SelectItem value="WALLET_ONLY">Wallet Only</SelectItem>
                <SelectItem value="TOKEN_GATED">Token Gated (future)</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="password"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Meeting Password</FormLabel>
            <FormControl>
              <Input type="password" placeholder="Required for password-protected meetings" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
