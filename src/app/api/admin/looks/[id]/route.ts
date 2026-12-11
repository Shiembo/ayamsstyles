import { NextResponse } from "next/server";
import { deleteLook, saveLook } from "@/lib/content";
import { denyGuest, failure } from "@/lib/http";
import { asLook } from "@/lib/parse";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const denied = await denyGuest();
  if (denied) return denied;
  try {
    const { id } = await context.params;
    const body = await request.json();
    await saveLook(asLook(body, id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    return failure(error);
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const denied = await denyGuest();
  if (denied) return denied;
  try {
    const { id } = await context.params;
    await deleteLook(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return failure(error);
  }
}
