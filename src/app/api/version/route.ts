import { NextResponse } from "next/server";

import { getDeployEnvironment } from "@/config/environments";
import { getVersionPayload } from "@/config/version";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    ...getVersionPayload(),
    environment: getDeployEnvironment(),
  });
}
