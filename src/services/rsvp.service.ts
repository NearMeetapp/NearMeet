import "server-only";

import type { RsvpStatus } from "@prisma/client";

import { prisma } from "@/lib/db";
import { notificationService } from "@/services/notification.service";

export const rsvpService = {
  async respondByToken(token: string, response: RsvpStatus, userId?: string) {
    const invitation = await prisma.invitation.findFirst({
      where: { token, deletedAt: null },
    });
    if (!invitation) throw new Error("Invitation not found");
    if (invitation.expiresAt && invitation.expiresAt < new Date()) {
      throw new Error("Invitation expired");
    }

    const invitationStatus =
      response === "ACCEPTED" ? "ACCEPTED" : response === "DECLINED" ? "DECLINED" : "PENDING";

    await prisma.invitation.update({
      where: { id: invitation.id },
      data: {
        status: invitationStatus,
        respondedAt: new Date(),
        inviteeId: userId ?? invitation.inviteeId,
      },
    });

    const rsvp = await prisma.rSVP.upsert({
      where: { invitationId: invitation.id },
      create: {
        invitationId: invitation.id,
        meetingId: invitation.meetingId,
        userId,
        email: invitation.email,
        status: response,
        respondedAt: new Date(),
      },
      update: { status: response, respondedAt: new Date(), userId },
    });

    if (invitation.inviterId) {
      await notificationService.create(
        invitation.inviterId,
        "RSVP updated",
        `${invitation.email ?? "A participant"} responded: ${response.toLowerCase()}`,
        `/dashboard/meetings/${invitation.meetingId}`,
      );
    }

    return rsvp;
  },

  async updateRsvp(userId: string, invitationId: string, status: RsvpStatus) {
    const invitation = await prisma.invitation.findFirst({
      where: { id: invitationId, deletedAt: null },
    });
    if (!invitation) throw new Error("Invitation not found");
    return this.respondByToken(invitation.token, status, userId);
  },

  async listByMeeting(meetingId: string, hostUserId: string) {
    const meeting = await prisma.meeting.findFirst({
      where: { id: meetingId, creatorId: hostUserId, deletedAt: null },
    });
    if (!meeting) throw new Error("Meeting not found");

    return prisma.rSVP.findMany({
      where: { meetingId },
      include: { invitation: true, user: { include: { profile: true } } },
      orderBy: { updatedAt: "desc" },
    });
  },
};
