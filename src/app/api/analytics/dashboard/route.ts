import { NextResponse } from "next/server";

import { getApiSession, unauthorizedResponse } from "@/lib/api/auth-route";
import { analyticsService } from "@/services/analytics.service";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function GET() {
  const session = await getApiSession();
  if (!session) return unauthorizedResponse();

  try {
    const data = await analyticsService.getDashboardAnalytics(session.sub);
    return NextResponse.json({ data });
  } catch (error) {
    console.error("[analytics] dashboard failed:", error);
    return NextResponse.json({ error: "Failed to load dashboard" }, { status: 500 });
  }
}
