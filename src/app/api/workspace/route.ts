import { NextResponse } from "next/server";

import { getApiSession, unauthorizedResponse } from "@/lib/api/auth-route";
import { workspaceService } from "@/services/workspace.service";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getApiSession();
  if (!session) return unauthorizedResponse();

  const data = await workspaceService.getUserWorkspace(session.sub);
  return NextResponse.json({ data });
}
