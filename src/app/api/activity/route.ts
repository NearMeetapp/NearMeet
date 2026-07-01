import { NextResponse } from "next/server";

import { getApiSession, unauthorizedResponse } from "@/lib/api/auth-route";
import { analyticsService } from "@/services/analytics.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await getApiSession();
  if (!session) return unauthorizedResponse();

  const { searchParams } = new URL(request.url);
  const limit = Number(searchParams.get("limit") ?? 20);
  const data = await analyticsService.getActivity(session.sub, limit);
  return NextResponse.json({ data });
}
