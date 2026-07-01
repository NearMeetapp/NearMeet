import { NextResponse } from "next/server";

import { getApiSession, unauthorizedResponse } from "@/lib/api/auth-route";
import { userService } from "@/services/user.service";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getApiSession();
  if (!session) return unauthorizedResponse();

  const data = await userService.getProfile(session.sub);
  if (!data) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ data });
}

export async function PATCH(request: Request) {
  const session = await getApiSession();
  if (!session) return unauthorizedResponse();

  const body = (await request.json()) as { displayName?: string; profileImage?: string };
  const data = await userService.update(session.sub, body);
  return NextResponse.json({ data });
}
