import { NextResponse } from "next/server";

import { getVersionPayload } from "@/config/version";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Liveness — process is running (no dependency checks). */
export async function GET() {
  return NextResponse.json({
    status: "alive",
    service: "nearmeet",
    version: getVersionPayload().version,
    timestamp: new Date().toISOString(),
  });
}
