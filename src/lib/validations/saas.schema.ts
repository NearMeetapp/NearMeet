import { z } from "zod";

export const upgradeSubscriptionSchema = z.object({
  organizationId: z.string().uuid(),
  planSlug: z.string().min(1),
});

export const cancelSubscriptionSchema = z.object({
  organizationId: z.string().uuid(),
  immediate: z.boolean().optional(),
});

export const inviteSeatSchema = z.object({
  organizationId: z.string().uuid(),
  email: z.string().email(),
});

export const assignSeatSchema = z.object({
  organizationId: z.string().uuid(),
  userId: z.string().uuid(),
});
