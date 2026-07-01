import "server-only";

import { prisma } from "@/lib/db";
import { logMeetingActivity } from "@/lib/meetings/audit";
import { emailService } from "@/services/email.service";
import { meetingService } from "@/services/meeting.service";
import { featureFlags } from "@/config/features";
import type { MeetingInvitation } from "@/types/meeting.types";
import { buildInviteUrl } from "@/utils/meeting-url";

function mapInvitation(inv: {
  id: string;
  meetingId: string;
  inviterId: string;
  inviteeId: string | null;
  email: string | null;
  status: string;
  token: string;
  message: string | null;
  expiresAt: Date | null;
  respondedAt: Date | null;
  createdAt: Date;
  invitee: { wallets: Array<{ address: string }> } | null;
}): MeetingInvitation {
  return {
    id: inv.id,
    meetingId: inv.meetingId,
    inviterId: inv.inviterId,
    inviteeId: inv.inviteeId,
    email: inv.email,
    walletAddress: inv.invitee?.wallets[0]?.address ?? null,
    status: inv.status as MeetingInvitation["status"],
    token: inv.token,
    message: inv.message,
    expiresAt: inv.expiresAt?.toISOString() ?? null,
    respondedAt: inv.respondedAt?.toISOString() ?? null,
    createdAt: inv.createdAt.toISOString(),
    inviteLink: buildInviteUrl(inv.token),
  };
}

export const invitationService = {
  async createInvites(
    inviterId: string,
    meetingId: string,
    options: {
      emails?: string[];
      walletAddresses?: string[];
      message?: string;
      expiresAt?: Date;
    },
  ): Promise<MeetingInvitation[]> {
    const meeting = await prisma.meeting.findFirst({
      where: { id: meetingId, creatorId: inviterId, deletedAt: null },
    });
    if (!meeting) throw new Error("Meeting not found");

    const invites: MeetingInvitation[] = [];
    const expiresAt = options.expiresAt ?? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    if (options.emails?.length) {
      for (const email of options.emails) {
        const inv = await prisma.invitation.create({
          data: {
            meetingId,
            inviterId,
            email,
            message: options.message,
            expiresAt,
            status: "PENDING",
          },
          include: { invitee: { include: { wallets: true } } },
        });
        const mapped = mapInvitation(inv);
        invites.push(mapped);

        if (featureFlags.emailInvites) {
          try {
            const meeting = await meetingService.findById(inviterId, meetingId);
            if (meeting) {
              await emailService.sendMeetingInvitation(inviterId, meeting, {
                id: inv.id,
                email,
                token: inv.token,
              });
            }
          } catch {
            /* email failure should not block invite record */
          }
        }
      }
    }

    if (options.walletAddresses?.length) {
      for (const address of options.walletAddresses) {
        const wallet = await prisma.wallet.findFirst({
          where: { address, deletedAt: null },
          include: { user: true },
        });
        const inv = await prisma.invitation.create({
          data: {
            meetingId,
            inviterId,
            inviteeId: wallet?.userId ?? undefined,
            email: wallet ? undefined : undefined,
            message: options.message,
            expiresAt,
            status: "PENDING",
          },
          include: { invitee: { include: { wallets: true } } },
        });
        invites.push(mapInvitation(inv));
        if (wallet?.userId) {
          await logMeetingActivity(inviterId, meetingId, "invitation_sent", `Invited ${address}`);
        }
      }
    }

    return invites;
  },

  async listByMeeting(meetingId: string, userId: string): Promise<MeetingInvitation[]> {
    const meeting = await prisma.meeting.findFirst({
      where: { id: meetingId, creatorId: userId, deletedAt: null },
    });
    if (!meeting) throw new Error("Meeting not found");

    const invitations = await prisma.invitation.findMany({
      where: { meetingId, deletedAt: null },
      include: { invitee: { include: { wallets: true } } },
      orderBy: { createdAt: "desc" },
    });
    return invitations.map(mapInvitation);
  },

  async respond(
    userId: string,
    invitationId: string,
    response: "ACCEPTED" | "DECLINED",
  ): Promise<MeetingInvitation> {
    const invitation = await prisma.invitation.findFirst({
      where: { id: invitationId, deletedAt: null },
      include: { invitee: { include: { wallets: true } } },
    });
    if (!invitation) throw new Error("Invitation not found");
    if (invitation.expiresAt && invitation.expiresAt < new Date()) {
      throw new Error("Invitation expired");
    }

    const updated = await prisma.invitation.update({
      where: { id: invitationId },
      data: { status: response, respondedAt: new Date(), inviteeId: userId },
      include: { invitee: { include: { wallets: true } } },
    });
    return mapInvitation(updated);
  },

  async findByToken(token: string): Promise<MeetingInvitation | null> {
    const inv = await prisma.invitation.findFirst({
      where: { token, deletedAt: null },
      include: { invitee: { include: { wallets: true } } },
    });
    return inv ? mapInvitation(inv) : null;
  },

  async cancelInvitation(userId: string, invitationId: string): Promise<void> {
    const inv = await prisma.invitation.findFirst({
      where: { id: invitationId, inviterId: userId },
    });
    if (!inv) throw new Error("Invitation not found");
    await prisma.invitation.update({
      where: { id: invitationId },
      data: { status: "CANCELLED", deletedAt: new Date() },
    });
  },
};
