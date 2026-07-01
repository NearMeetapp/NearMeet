import { NextResponse } from "next/server";

import { generateActionItems, updateActionItem } from "@/actions/ai.actions";
import { getApiSession } from "@/lib/api/auth-route";
import {
  generateActionItemsSchema,
  meetingIdSchema,
  updateActionItemSchema,
} from "@/lib/validations/ai.schema";
import { actionItemService } from "@/services/action-item.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const meetingId = new URL(request.url).searchParams.get("meetingId");
  try {
    const id = meetingIdSchema.parse(meetingId);
    const items = await actionItemService.list(id);
    return NextResponse.json({ data: items });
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
    const input = generateActionItemsSchema.parse(body);
    const result = await generateActionItems(input);
    return NextResponse.json({ data: result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Action items generation failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const input = updateActionItemSchema.parse(body);
    const result = await updateActionItem(input);
    return NextResponse.json({ data: result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Update failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
