import { NextResponse } from "next/server";

import { generateInsights } from "@/actions/ai.actions";
import { getApiSession } from "@/lib/api/auth-route";
import { generateInsightsSchema, meetingIdSchema } from "@/lib/validations/ai.schema";
import { insightService } from "@/services/insight.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const meetingId = new URL(request.url).searchParams.get("meetingId");
  try {
    const id = meetingIdSchema.parse(meetingId);
    const insights = await insightService.getLatest(id);
    return NextResponse.json({ data: insights });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function POST(request: Request) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const input = generateInsightsSchema.parse(body);
    const result = await generateInsights(input);
    return NextResponse.json({ data: result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Insights generation failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
