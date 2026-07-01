import { NextResponse } from "next/server";

import { generateSummary } from "@/actions/ai.actions";
import { getApiSession } from "@/lib/api/auth-route";
import { generateSummarySchema } from "@/lib/validations/ai.schema";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const input = generateSummarySchema.parse(body);

    if (input.stream) {
      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        async start(controller) {
          try {
            controller.enqueue(encoder.encode('data: {"status":"processing"}\n\n'));
            const result = await generateSummary({ meetingId: input.meetingId });
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ done: true, summary: result.summary })}\n\n`),
            );
          } catch (error) {
            const message = error instanceof Error ? error.message : "Failed";
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: message })}\n\n`));
          } finally {
            controller.close();
          }
        },
      });
      return new Response(stream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
      });
    }

    const result = await generateSummary(input);
    return NextResponse.json({ data: result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Summary generation failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function GET(request: Request) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const meetingId = searchParams.get("meetingId");
  if (!meetingId) {
    return NextResponse.json({ error: "meetingId required" }, { status: 400 });
  }

  const { summaryService } = await import("@/services/summary.service");
  const [latest, versions] = await Promise.all([
    summaryService.getLatest(meetingId),
    summaryService.listVersions(meetingId),
  ]);
  return NextResponse.json({ data: { latest, versions } });
}
