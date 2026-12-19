import "server-only";

import { randomBytes } from "crypto";

import type { WalletProvider } from "@prisma/client";

import { logAuthEvent } from "@/lib/auth/audit";
import { AUTH_RATE_LIMITS, NONCE_EXPIRY_MINUTES } from "@/lib/auth/constants";
import { generateCsrfToken } from "@/lib/auth/csrf-server";
import {
  buildAuthMessage,
  getDomainFromAuthMessage,
  nonceHexToBuffer,
  resolveAuthRecipient,
} from "@/lib/auth/message";
import { verifyNearSignature } from "@/lib/auth/near-signature";
import {
  createAccessToken,
  generateRefreshToken,
  getRefreshTokenExpiry,
  hashToken,
} from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { env } from "@/config/env";
import { nearNetwork } from "@/config/near";
import { userService } from "@/services/user.service";
import { checkRateLimit } from "@/utils/rate-limit";

export interface RequestMeta {
  ipAddress?: string | null;
  userAgent?: string | null;
  host?: string | null;
}

export interface NonceResult {
  nonce: string;
  message: string;
  recipient: string;
  expiresAt: Date;
  walletId: string;
}

export interface VerifyWalletInput {
  walletAddress: string;
  signature: string;
  publicKey: string;
  nonce: string;
  provider: WalletProvider;
}

export interface AuthTokensResult {
  accessToken: string;
  refreshToken: string;
  csrfToken: string;
  expiresAt: Date;
  user: {
    id: string;
    walletAddress: string;
    displayName: string | null;
    profileImage: string | null;
    network: string;
  };
}

export const authService = {
  async generateNonce(
    walletAddress: string,
    provider: WalletProvider,
    meta: RequestMeta = {},
  ): Promise<NonceResult> {
    const rateKey = `nonce:${meta.ipAddress ?? walletAddress}`;
    const limit = checkRateLimit(
      rateKey,
      AUTH_RATE_LIMITS.nonce.max,
      AUTH_RATE_LIMITS.nonce.windowMs,
    );
    if (!limit.allowed) {
      throw new Error("Rate limit exceeded for nonce generation");
    }

    const recipient = resolveAuthRecipient(env.NEXT_PUBLIC_APP_URL, meta.host);
    const nonceBytes = randomBytes(32);
    const nonce = nonceBytes.toString("hex");
    const issuedAt = Date.now();
    const message = buildAuthMessage(nonce, recipient, issuedAt);
    const expiresAt = new Date(Date.now() + NONCE_EXPIRY_MINUTES * 60 * 1000);

    const wallet = await prisma.wallet.upsert({
      where: { address: walletAddress },
      update: {
        provider,
        lastConnected: new Date(),
        deletedAt: null,
      },
      create: {
        address: walletAddress,
        provider,
        lastConnected: new Date(),
      },
    });

    await prisma.walletNonce.create({
      data: {
        walletId: wallet.id,
        nonce,
        message,
        expiresAt,
      },
    });

    return { nonce, message, recipient, expiresAt, walletId: wallet.id };
  },

  async verifyWallet(input: VerifyWalletInput, meta: RequestMeta = {}): Promise<AuthTokensResult> {
    const { walletAddress, signature, publicKey, nonce, provider } = input;

    const rateKey = `verify:${meta.ipAddress ?? walletAddress}`;
    const limit = checkRateLimit(
      rateKey,
      AUTH_RATE_LIMITS.verify.max,
      AUTH_RATE_LIMITS.verify.windowMs,
    );
    if (!limit.allowed) {
      await logAuthEvent({
        event: "FAILED_VERIFICATION",
        walletAddress,
        metadata: { reason: "rate_limit" },
        ...meta,
      });
      throw new Error("Rate limit exceeded for verification");
    }

    const wallet = await prisma.wallet.findFirst({
      where: { address: walletAddress, deletedAt: null },
    });

    if (!wallet) {
      await logAuthEvent({
        event: "FAILED_VERIFICATION",
        walletAddress,
        metadata: { reason: "wallet_not_found" },
        ...meta,
      });
      throw new Error("Wallet not found");
    }

    const walletNonce = await prisma.walletNonce.findFirst({
      where: {
        walletId: wallet.id,
        nonce,
        deletedAt: null,
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!walletNonce) {
      await logAuthEvent({
        event: "FAILED_VERIFICATION",
        walletAddress,
        metadata: { reason: "invalid_or_expired_nonce" },
        ...meta,
      });
      throw new Error("Invalid or expired nonce");
    }

    const recipient =
      getDomainFromAuthMessage(walletNonce.message) ??
      resolveAuthRecipient(env.NEXT_PUBLIC_APP_URL, meta.host);
    let nonceBuffer: Buffer;

    try {
      nonceBuffer = nonceHexToBuffer(nonce);
    } catch {
      await logAuthEvent({
        event: "FAILED_VERIFICATION",
        walletAddress,
        metadata: { reason: "invalid_nonce_format" },
        ...meta,
      });
      throw new Error("Invalid nonce format");
    }

    const isValid = verifyNearSignature({
      walletAddress,
      signature,
      publicKey,
      message: walletNonce.message,
      nonce: nonceBuffer,
      recipient,
    });

    if (!isValid) {
      await prisma.walletSignature.create({
        data: {
          walletId: wallet.id,
          message: walletNonce.message,
          signature,
          publicKey,
          nonce,
          verified: false,
        },
      });

      await logAuthEvent({
        event: "FAILED_SIGNATURE",
        walletAddress,
        metadata: { nonce },
        ...meta,
      });
      throw new Error("Invalid signature");
    }

    await prisma.$transaction([
      prisma.walletNonce.update({
        where: { id: walletNonce.id },
        data: { usedAt: new Date() },
      }),
      prisma.walletSignature.create({
        data: {
          walletId: wallet.id,
          message: walletNonce.message,
          signature,
          publicKey,
          nonce,
          verified: true,
        },
      }),
      prisma.walletVerification.create({
        data: {
          walletId: wallet.id,
          method: "nep413_signature",
          metadata: { recipient, network: nearNetwork },
        },
      }),
      prisma.wallet.update({
        where: { id: wallet.id },
        data: { provider, publicKey, lastConnected: new Date() },
      }),
    ]);

    let user = await userService.findByWallet(walletAddress);

    if (!user) {
      user = await userService.create(walletAddress, provider, publicKey);
    } else if (!wallet.userId) {
      await userService.linkWallet(user.id, walletAddress, provider, publicKey);
    }

    await prisma.walletSignature.updateMany({
      where: { walletId: wallet.id, nonce, verified: true },
      data: { userId: user.id },
    });

    const sessionId = crypto.randomUUID();
    const refreshTokenRaw = generateRefreshToken();
    const refreshTokenHash = await hashToken(refreshTokenRaw);
    const csrfToken = generateCsrfToken();

    const {
      token: accessToken,
      expiresAt,
      tokenHash,
    } = await createAccessToken({
      sub: user.id,
      sessionId,
      walletAddress,
      displayName: user.displayName,
      profileImage: user.profileImage,
      network: nearNetwork,
    });

    const refreshExpiresAt = getRefreshTokenExpiry();

    await prisma.$transaction([
      prisma.session.create({
        data: {
          id: sessionId,
          userId: user.id,
          token: tokenHash,
          ipAddress: meta.ipAddress ?? undefined,
          userAgent: meta.userAgent ?? undefined,
          expiresAt,
        },
      }),
      prisma.refreshToken.create({
        data: {
          userId: user.id,
          token: refreshTokenHash,
          expiresAt: refreshExpiresAt,
        },
      }),
    ]);

    await logAuthEvent({
      event: "SESSION_CREATED",
      userId: user.id,
      walletAddress,
      metadata: { sessionId, network: nearNetwork },
      ...meta,
    });

    await logAuthEvent({
      event: "WALLET_CONNECTED",
      userId: user.id,
      walletAddress,
      metadata: { provider },
      ...meta,
    });

    return {
      accessToken,
      refreshToken: refreshTokenRaw,
      csrfToken,
      expiresAt,
      user: {
        id: user.id,
        walletAddress,
        displayName: user.displayName,
        profileImage: user.profileImage,
        network: nearNetwork,
      },
    };
  },

  async refreshSession(refreshTokenRaw: string, meta: RequestMeta = {}): Promise<AuthTokensResult> {
    const rateKey = `refresh:${meta.ipAddress ?? "unknown"}`;
    const limit = checkRateLimit(
      rateKey,
      AUTH_RATE_LIMITS.refresh.max,
      AUTH_RATE_LIMITS.refresh.windowMs,
    );
    if (!limit.allowed) {
      throw new Error("Rate limit exceeded for session refresh");
    }

    const refreshTokenHash = await hashToken(refreshTokenRaw);

    const storedToken = await prisma.refreshToken.findFirst({
      where: {
        token: refreshTokenHash,
        revokedAt: null,
        deletedAt: null,
        expiresAt: { gt: new Date() },
      },
      include: {
        user: {
          include: {
            wallets: { where: { isPrimary: true, deletedAt: null }, take: 1 },
            profile: true,
          },
        },
      },
    });

    if (!storedToken?.user) {
      await logAuthEvent({
        event: "SESSION_EXPIRED",
        metadata: { reason: "invalid_refresh_token" },
        ...meta,
      });
      throw new Error("Invalid refresh token");
    }

    const primaryWallet = storedToken.user.wallets[0];
    if (!primaryWallet) {
      throw new Error("No wallet linked to user");
    }

    await prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { revokedAt: new Date() },
    });

    const sessionId = crypto.randomUUID();
    const newRefreshRaw = generateRefreshToken();
    const newRefreshHash = await hashToken(newRefreshRaw);
    const csrfToken = generateCsrfToken();

    const walletAddress = primaryWallet.address;
    const displayName = storedToken.user.profile?.displayName ?? null;
    const profileImage = storedToken.user.profile?.avatarUrl ?? null;

    const {
      token: accessToken,
      expiresAt,
      tokenHash,
    } = await createAccessToken({
      sub: storedToken.userId,
      sessionId,
      walletAddress,
      displayName,
      profileImage,
      network: nearNetwork,
    });

    await prisma.$transaction([
      prisma.session.create({
        data: {
          id: sessionId,
          userId: storedToken.userId,
          token: tokenHash,
          ipAddress: meta.ipAddress ?? undefined,
          userAgent: meta.userAgent ?? undefined,
          expiresAt,
        },
      }),
      prisma.refreshToken.create({
        data: {
          userId: storedToken.userId,
          token: newRefreshHash,
          expiresAt: getRefreshTokenExpiry(),
        },
      }),
    ]);

    await logAuthEvent({
      event: "SESSION_REFRESHED",
      userId: storedToken.userId,
      walletAddress,
      metadata: { sessionId },
      ...meta,
    });

    return {
      accessToken,
      refreshToken: newRefreshRaw,
      csrfToken,
      expiresAt,
      user: {
        id: storedToken.userId,
        walletAddress,
        displayName,
        profileImage,
        network: nearNetwork,
      },
    };
  },

  async logout(sessionId: string | undefined, userId: string | undefined, meta: RequestMeta = {}) {
    if (sessionId) {
      await prisma.session.updateMany({
        where: { id: sessionId, deletedAt: null },
        data: { deletedAt: new Date() },
      });
    }

    if (userId) {
      await prisma.refreshToken.updateMany({
        where: { userId, revokedAt: null, deletedAt: null },
        data: { revokedAt: new Date() },
      });
    }

    await logAuthEvent({
      event: "LOGOUT",
      userId,
      metadata: { sessionId },
      ...meta,
    });

    if (userId) {
      await logAuthEvent({
        event: "WALLET_DISCONNECTED",
        userId,
        ...meta,
      });
    }
  },
};

export { AUTH_RATE_LIMITS };
