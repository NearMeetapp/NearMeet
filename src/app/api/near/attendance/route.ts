import { NextResponse } from "next/server";

import { verifyAttendance } from "@/actions/near.actions";
import { getApiSession } from "@/lib/api/auth-route";
import { verifyAttendanceSchema } from "@/lib/validations/near.schema";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const session = await getApiSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const input = verifyAttendanceSchema.parse(body);
    const result = await verifyAttendance(input);
    return NextResponse.json({ data: result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Attendance verification failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
