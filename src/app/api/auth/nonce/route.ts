import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import type { WalletProvider } from "@prisma/client";
import { z } from "zod";

import { getRequestMeta } from "@/lib/auth/api-helpers";
import { authService } from "@/services/auth.service";

export const dynamic = "force-dynamic";

const nonceQuerySchema = z.object({
  walletAddress: z.string().min(2),
  provider: z
    .enum(["MY_NEAR_WALLET", "HERE_WALLET", "SENDER", "METEOR", "OTHER"])
    .default("MY_NEAR_WALLET"),
});

export async function GET(request: NextRequest) {
  try {
    const params = Object.fromEntries(request.nextUrl.searchParams);
    const parsed = nonceQuerySchema.safeParse(params);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const { walletAddress, provider } = parsed.data;
    const result = await authService.generateNonce(
      walletAddress,
      provider as WalletProvider,
      getRequestMeta(request),
    );

    return NextResponse.json({
      data: {
        nonce: result.nonce,
        message: result.message,
        recipient: result.recipient,
        expiresAt: result.expiresAt.toISOString(),
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to generate nonce";
    const status = message.includes("Rate limit") ? 429 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
