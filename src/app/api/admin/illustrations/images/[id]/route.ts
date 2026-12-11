import { NextResponse } from "next/server";
import { removeIllustrationImage } from "@/lib/content";
import { denyGuest, failure } from "@/lib/http";

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const denied = await denyGuest();
  if (denied) return denied;
  try {
    const { id } = await context.params;
    await removeIllustrationImage(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return failure(error);
  }
}
