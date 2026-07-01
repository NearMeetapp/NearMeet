import { NextResponse } from "next/server";

import { getOnChainHistory } from "@/actions/near.actions";
import { getApiSession } from "@/lib/api/auth-route";
import { nearHistoryQuerySchema } from "@/lib/validations/near.schema";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await getApiSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const query = nearHistoryQuerySchema.parse({
      meetingId: searchParams.get("meetingId") ?? undefined,
      walletAddress: searchParams.get("walletAddress") ?? undefined,
    });
    const result = await getOnChainHistory(query.meetingId, query.walletAddress);
    return NextResponse.json({ data: result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load history";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
