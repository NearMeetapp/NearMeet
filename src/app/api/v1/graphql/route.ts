import { NextResponse } from "next/server";

import { requirePlatformAuth } from "@/platform/api/middleware";
import { graphqlService } from "@/services/graphql.service";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const authResult = await requirePlatformAuth(request);
  if ("error" in authResult) return authResult.error;

  try {
    const body = await request.json();
    const result = await graphqlService.execute(authResult.auth, body);
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json(
      { errors: [{ message: e instanceof Error ? e.message : "GraphQL error" }] },
      { status: 400 },
    );
  }
}

export async function GET() {
  return NextResponse.json({
    data: { schema: graphqlService.getSchema(), subscriptions: "placeholder" },
  });
}
