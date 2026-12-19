"use client";

import type { UseFormReturn } from "react-hook-form";

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { CreateMeetingFormValues } from "@/lib/validations/meeting.schema";
import { getAppBaseUrl } from "@/utils/app-url";

interface Props {
  form: UseFormReturn<CreateMeetingFormValues>;
}

export function MeetingBasicFields({ form }: Props) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <FormField
        control={form.control}
        name="name"
        render={({ field }) => (
          <FormItem className="md:col-span-2">
            <FormLabel>Meeting Title</FormLabel>
            <FormControl>
              <Input placeholder="Weekly team sync" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="description"
        render={({ field }) => (
          <FormItem className="md:col-span-2">
            <FormLabel>Description</FormLabel>
            <FormControl>
              <Textarea placeholder="Meeting agenda and notes" rows={3} {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="type"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Meeting Type</FormLabel>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="instant">Instant Meeting</SelectItem>
                <SelectItem value="scheduled">Scheduled Meeting</SelectItem>
                <SelectItem value="recurring">Recurring Meeting</SelectItem>
                <SelectItem value="personal">Personal Meeting Room</SelectItem>
                <SelectItem value="template">Template-based</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="category"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Category</FormLabel>
            <FormControl>
              <Input placeholder="e.g. Engineering" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="language"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Language</FormLabel>
            <FormControl>
              <Input {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="maxParticipants"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Maximum Participants</FormLabel>
            <FormControl>
              <Input type="number" min={2} max={1000} {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="theme"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Color Theme</FormLabel>
            <FormControl>
              <Input placeholder="near-blue" {...field} />
            </FormControl>
            <FormDescription>Optional meeting accent color</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="imageUrl"
        render={({ field }) => (
          <FormItem className="md:col-span-2">
            <FormLabel>Meeting Image URL</FormLabel>
            <FormControl>
              <Input placeholder="https://..." {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="vanitySlug"
        render={({ field }) => (
          <FormItem className="md:col-span-2">
            <FormLabel>Vanity URL</FormLabel>
            <FormControl>
              <Input placeholder="design-review" {...field} />
            </FormControl>
            <FormDescription>
              {getAppBaseUrl().replace(/^https?:\/\//, "")}/meet/your-slug
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
