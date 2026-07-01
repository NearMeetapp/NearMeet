import { NextResponse } from "next/server";

import { getAccessTokenFromCookies } from "@/lib/auth/api-helpers";
import { verifyAccessToken } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const accessToken = await getAccessTokenFromCookies();

    if (!accessToken) {
      return NextResponse.json({ data: { authenticated: false } });
    }

    const payload = await verifyAccessToken(accessToken);

    if (!payload) {
      return NextResponse.json({ data: { authenticated: false } });
    }

    return NextResponse.json({
      data: {
        authenticated: true,
        user: {
          id: payload.sub,
          walletAddress: payload.walletAddress,
          displayName: payload.displayName,
          profileImage: payload.profileImage,
          network: payload.network,
        },
        sessionId: payload.sessionId,
      },
    });
  } catch {
    return NextResponse.json({ data: { authenticated: false } });
  }
}
