import "server-only";

import type { WalletProvider } from "@prisma/client";

import { nearNetwork } from "@/config/near";
import { prisma } from "@/lib/db";

import type { User } from "@/types/user.types";

function mapUser(record: {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  wallets: Array<{ address: string; isPrimary: boolean }>;
  profile: { displayName: string | null; avatarUrl: string | null } | null;
}): User {
  const primaryWallet =
    record.wallets.find((w) => w.isPrimary) ?? record.wallets[0];

  return {
    id: record.id,
    walletAddress: primaryWallet?.address ?? "",
    displayName: record.profile?.displayName ?? null,
    profileImage: record.profile?.avatarUrl ?? null,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export const userService = {
  async findByWallet(walletAddress: string): Promise<User | null> {
    const wallet = await prisma.wallet.findFirst({
      where: { address: walletAddress, deletedAt: null },
      include: {
        user: {
          include: {
            wallets: { where: { deletedAt: null } },
            profile: true,
          },
        },
      },
    });

    if (!wallet?.user) return null;
    return mapUser(wallet.user);
  },

  async create(walletAddress: string, provider: WalletProvider, publicKey?: string): Promise<User> {
    const existingWallet = await prisma.wallet.findFirst({
      where: { address: walletAddress, deletedAt: null },
    });

    if (existingWallet?.userId) {
      const linked = await prisma.user.findUniqueOrThrow({
        where: { id: existingWallet.userId },
        include: {
          wallets: { where: { deletedAt: null } },
          profile: true,
        },
      });
      return mapUser(linked);
    }

    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          profile: {
            create: {
              displayName: walletAddress.split(".")[0] ?? walletAddress,
            },
          },
          preferences: { create: {} },
          ...(existingWallet
            ? {}
            : {
                wallets: {
                  create: {
                    address: walletAddress,
                    provider,
                    publicKey,
                    isPrimary: true,
                    lastConnected: new Date(),
                  },
                },
              }),
        },
        include: {
          wallets: { where: { deletedAt: null } },
          profile: true,
        },
      });

      if (existingWallet) {
        await tx.wallet.update({
          where: { id: existingWallet.id },
          data: {
            userId: created.id,
            provider,
            publicKey,
            isPrimary: true,
            lastConnected: new Date(),
          },
        });

        return tx.user.findUniqueOrThrow({
          where: { id: created.id },
          include: {
            wallets: { where: { deletedAt: null } },
            profile: true,
          },
        });
      }

      return created;
    });

    return mapUser(user);
  },

  async findOrCreate(
    walletAddress: string,
    provider: WalletProvider,
    publicKey?: string,
  ): Promise<User> {
    const existing = await this.findByWallet(walletAddress);
    if (existing) return existing;
    return this.create(walletAddress, provider, publicKey);
  },

  async linkWallet(
    userId: string,
    walletAddress: string,
    provider: WalletProvider,
    publicKey?: string,
  ): Promise<void> {
    await prisma.wallet.upsert({
      where: { address: walletAddress },
      update: {
        userId,
        provider,
        publicKey,
        lastConnected: new Date(),
        deletedAt: null,
      },
      create: {
        userId,
        address: walletAddress,
        provider,
        publicKey,
        isPrimary: false,
        lastConnected: new Date(),
      },
    });
  },

  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        wallets: { where: { deletedAt: null } },
        profile: true,
        workspaceMembers: {
          where: { deletedAt: null },
          include: { workspace: true },
          take: 1,
        },
      },
    });

    if (!user) return null;

    const primaryWallet =
      user.wallets.find((w) => w.isPrimary) ?? user.wallets[0];
    const workspace = user.workspaceMembers[0]?.workspace;

    const [totalMeetings, analyticsAgg, participantsAgg] = await Promise.all([
      prisma.meeting.count({ where: { creatorId: userId, deletedAt: null } }),
      prisma.meetingAnalytics.aggregate({
        where: { meeting: { creatorId: userId, deletedAt: null } },
        _sum: { totalDurationSecs: true },
      }),
      prisma.meetingAnalytics.aggregate({
        where: { meeting: { creatorId: userId, deletedAt: null } },
        _sum: { totalParticipants: true },
      }),
    ]);

    const hoursInMeeting = Math.round(((analyticsAgg._sum.totalDurationSecs ?? 0) / 3600) * 10) / 10;
    const participantsHosted = participantsAgg._sum.totalParticipants ?? 0;

    return {
      id: user.id,
      walletAddress: primaryWallet?.address ?? "",
      displayName: user.profile?.displayName ?? null,
      profileImage: user.profile?.avatarUrl ?? null,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      totalMeetings,
      hoursInMeeting,
      participantsHosted,
      memberSince: user.createdAt.toISOString(),
      workspace: workspace?.name ?? "Personal Workspace",
      role: user.workspaceMembers[0]?.role ?? "OWNER",
      network: nearNetwork,
    };
  },

  async update(userId: string, data: { displayName?: string; profileImage?: string }) {
    await prisma.userProfile.upsert({
      where: { userId },
      update: {
        displayName: data.displayName,
        avatarUrl: data.profileImage,
      },
      create: {
        userId,
        displayName: data.displayName,
        avatarUrl: data.profileImage,
      },
    });

    const updated = await this.findByWallet(
      (
        await prisma.wallet.findFirst({ where: { userId, isPrimary: true } })
      )?.address ?? "",
    );
    if (!updated) throw new Error("User not found");
    return updated;
  },
};
