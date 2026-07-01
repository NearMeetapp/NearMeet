import { z } from "zod";

export const inviteByEmailSchema = z.object({
  emails: z
    .array(z.string().email("Invalid email address"))
    .min(1, "At least one email is required")
    .max(20, "Maximum 20 invites at once"),
  message: z.string().max(500).optional(),
  sendCalendarInvite: z.boolean().default(true),
});

export type InviteByEmailFormValues = z.infer<typeof inviteByEmailSchema>;
