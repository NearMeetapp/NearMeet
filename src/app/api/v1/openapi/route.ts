import { NextResponse } from "next/server";

import { OPENAPI_SPEC } from "@/platform/openapi/spec";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(OPENAPI_SPEC);
}
