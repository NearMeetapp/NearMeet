import type { EmailLogStatus } from "@prisma/client";

import { prisma } from "@/lib/db";

export async function updateDeliveryStatus(
  deliveryId: string,
  status: EmailLogStatus,
  patch?: { resendId?: string; lastError?: string; sentAt?: Date; deliveredAt?: Date; openedAt?: Date },
) {
  const delivery = await prisma.emailDelivery.update({
    where: { id: deliveryId },
    data: {
      status,
      attempts: { increment: 1 },
      resendId: patch?.resendId,
      lastError: patch?.lastError,
      sentAt: patch?.sentAt,
      deliveredAt: patch?.deliveredAt,
      openedAt: patch?.openedAt,
    },
    include: { emailLog: true },
  });

  await prisma.emailLog.update({
    where: { id: delivery.emailLogId },
    data: { status },
  });

  if (delivery.emailLog.invitationId) {
    const invitationStatus =
      status === "SENT" || status === "DELIVERED"
        ? "SENT"
        : status === "OPENED"
          ? "OPENED"
          : status === "BOUNCED" || status === "FAILED"
            ? "BOUNCED"
            : undefined;

    if (invitationStatus) {
      await prisma.invitation.update({
        where: { id: delivery.emailLog.invitationId },
        data: { status: invitationStatus },
      });
    }

    if (delivery.emailLog.invitationId && (status === "SENT" || status === "DELIVERED")) {
      await prisma.invitationEmail.updateMany({
        where: { invitationId: delivery.emailLog.invitationId },
        data: { status: invitationStatus, sentAt: patch?.sentAt ?? new Date(), resendId: patch?.resendId },
      });
    }
  }

  return delivery;
}

export async function markEmailOpened(resendId: string) {
  const delivery = await prisma.emailDelivery.findFirst({
    where: { resendId },
    include: { emailLog: true },
  });
  if (!delivery) return null;

  return updateDeliveryStatus(delivery.id, "OPENED", { openedAt: new Date() });
}
