"use server";

import { revalidatePath } from "next/cache";

import { getServerSession } from "@/lib/auth/get-session";
import {
  assignSeatSchema,
  cancelSubscriptionSchema,
  inviteSeatSchema,
  upgradeSubscriptionSchema,
} from "@/lib/validations/saas.schema";
import { subscriptionService } from "@/services/subscription.service";
import { seatService } from "@/services/billing.service";
import { usageService } from "@/services/usage.service";
import { planService } from "@/services/plan.service";

async function requireUserId() {
  const session = await getServerSession();
  if (!session) throw new Error("Unauthorized");
  return session.userId;
}

export async function getSubscriptionAction(organizationId: string) {
  await requireUserId();
  const subscription = await subscriptionService.get(organizationId);
  return { success: true, subscription };
}

export async function upgradeSubscriptionAction(raw: unknown) {
  const userId = await requireUserId();
  const input = upgradeSubscriptionSchema.parse(raw);
  const sub = await subscriptionService.upgrade(userId, input.organizationId, input.planSlug);
  revalidatePath("/dashboard/billing");
  return { success: true, subscription: sub };
}

export async function cancelSubscriptionAction(raw: unknown) {
  const userId = await requireUserId();
  const input = cancelSubscriptionSchema.parse(raw);
  const sub = await subscriptionService.cancel(userId, input.organizationId, input.immediate);
  revalidatePath("/dashboard/billing");
  return { success: true, subscription: sub };
}

export async function getUsageAction(organizationId: string) {
  const userId = await requireUserId();
  const usage = await usageService.getSummary(userId, organizationId);
  return { success: true, usage };
}

export async function listPlansAction() {
  await requireUserId();
  await planService.ensurePlans();
  const plans = await planService.list();
  return { success: true, plans };
}

export async function inviteSeatAction(raw: unknown) {
  const userId = await requireUserId();
  const input = inviteSeatSchema.parse(raw);
  const seat = await seatService.invite(userId, input.organizationId, input.email);
  revalidatePath("/dashboard/billing/seats");
  return { success: true, seat };
}

export async function assignSeatAction(raw: unknown) {
  const userId = await requireUserId();
  const input = assignSeatSchema.parse(raw);
  const seat = await seatService.assign(userId, input.organizationId, input.userId);
  revalidatePath("/dashboard/billing/seats");
  return { success: true, seat };
}
