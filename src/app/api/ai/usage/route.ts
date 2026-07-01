import { NextResponse } from "next/server";

import { getAIUsageStats } from "@/actions/ai.actions";
import { getApiSession } from "@/lib/api/auth-route";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const stats = await getAIUsageStats();
    return NextResponse.json({ data: stats });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load usage";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
