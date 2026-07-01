import { NextResponse } from "next/server";

import { createMeetingOnChain } from "@/actions/near.actions";
import { getApiSession } from "@/lib/api/auth-route";
import { createOnChainMeetingSchema } from "@/lib/validations/near.schema";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const session = await getApiSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const input = createOnChainMeetingSchema.parse(body);
    const result = await createMeetingOnChain(input);
    return NextResponse.json({ data: result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to prepare on-chain meeting";
    const status = message === "Unauthorized" ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
