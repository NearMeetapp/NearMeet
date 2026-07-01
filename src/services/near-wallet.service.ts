import "server-only";

import { prisma } from "@/lib/db";

export class NearWalletError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NearWalletError";
  }
}

export const nearWalletService = {
  async assertUserOwnsWallet(userId: string, walletAddress: string) {
    const wallet = await prisma.wallet.findFirst({
      where: {
        address: walletAddress,
        userId,
        deletedAt: null,
      },
    });
    if (!wallet) {
      throw new NearWalletError("Wallet does not belong to the authenticated user");
    }
    return wallet;
  },

  async resolveWalletForUser(userId: string, walletAddress: string) {
    return this.assertUserOwnsWallet(userId, walletAddress);
  },

  async getPrimaryWallet(userId: string) {
    const wallet = await prisma.wallet.findFirst({
      where: { userId, deletedAt: null, isPrimary: true },
    });
    if (wallet) return wallet;
    return prisma.wallet.findFirst({
      where: { userId, deletedAt: null },
      orderBy: { lastConnected: "desc" },
    });
  },

  normalizeAccountId(accountId: string) {
    return accountId.trim().toLowerCase();
  },

  accountsMatch(a: string, b: string) {
    return this.normalizeAccountId(a) === this.normalizeAccountId(b);
  },
};
