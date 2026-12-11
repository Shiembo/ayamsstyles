import { NextResponse } from "next/server";
import { deleteLookImage, updateLookImage } from "@/lib/content";
import { denyGuest, failure } from "@/lib/http";
import type { LookImage } from "@/lib/types";

export async function PATCH(request: Request, context: { params: Promise<{ id: string; imageId: string }> }) {
  const denied = await denyGuest();
  if (denied) return denied;
  try {
    const { id, imageId } = await context.params;
    const body = (await request.json()) as LookImage;
    await updateLookImage(id, { ...body, id: imageId });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return failure(error);
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string; imageId: string }> }) {
  const denied = await denyGuest();
  if (denied) return denied;
  try {
    const { id, imageId } = await context.params;
    await deleteLookImage(id, imageId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return failure(error);
  }
}
