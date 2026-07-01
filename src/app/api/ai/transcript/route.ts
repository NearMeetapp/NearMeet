import { NextResponse } from "next/server";

import { generateTranscript } from "@/actions/ai.actions";
import { getApiSession } from "@/lib/api/auth-route";
import { generateTranscriptSchema, meetingIdSchema } from "@/lib/validations/ai.schema";
import { transcriptService } from "@/services/transcript.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const meetingId = searchParams.get("meetingId");
  const format = searchParams.get("format") ?? "json";

  try {
    const id = meetingIdSchema.parse(meetingId);
    if (format === "txt") {
      const text = await transcriptService.exportTranscript(id, "txt");
      return new Response(text, {
        headers: { "Content-Type": "text/plain" },
      });
    }
    const segments = await transcriptService.list(id);
    return NextResponse.json({ data: segments });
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
    const input = generateTranscriptSchema.parse(body);
    const result = await generateTranscript(input);
    return NextResponse.json({ data: result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Transcript ingestion failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
