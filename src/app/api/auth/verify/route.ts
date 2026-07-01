import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import type { WalletProvider } from "@prisma/client";
import { z } from "zod";

import { getRequestMeta, setAuthCookies } from "@/lib/auth/api-helpers";
import { verifySignatureSchema } from "@/lib/validations/auth.schema";
import { authService } from "@/services/auth.service";

export const dynamic = "force-dynamic";

const verifyBodySchema = verifySignatureSchema.extend({
  provider: z
    .enum(["MY_NEAR_WALLET", "HERE_WALLET", "SENDER", "METEOR", "OTHER"])
    .default("MY_NEAR_WALLET"),
});

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as unknown;
    const parsed = verifyBodySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const { walletAddress, signature, publicKey, nonce, provider } = parsed.data;

    const tokens = await authService.verifyWallet(
      {
        walletAddress,
        signature,
        publicKey,
        nonce,
        provider: provider as WalletProvider,
      },
      getRequestMeta(request),
    );

    const response = NextResponse.json({
      data: {
        success: true,
        user: tokens.user,
        expiresAt: tokens.expiresAt.toISOString(),
      },
    });

    setAuthCookies(response, tokens);
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Verification failed";
    const status =
      message.includes("Rate limit") ? 429 : message.includes("Invalid") ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
