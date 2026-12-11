import { NextResponse } from "next/server";
import { addLookImages, reorderLookImages } from "@/lib/content";
import { denyGuest, failure } from "@/lib/http";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const denied = await denyGuest();
  if (denied) return denied;
  try {
    const { id } = await context.params;
    const form = await request.formData();
    const kind = form.get("kind") === "sketch" ? "sketch" : "finished";
    const files = form.getAll("files").filter((item): item is File => item instanceof File && item.size > 0);
    const prepared = await Promise.all(
      files.map(async (file) => ({
        bytes: Buffer.from(await file.arrayBuffer()),
        type: file.type,
        name: file.name,
      })),
    );
    const images = await addLookImages(id, prepared, kind);
    return NextResponse.json({ images });
  } catch (error) {
    return failure(error);
  }
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const denied = await denyGuest();
  if (denied) return denied;
  try {
    const { id } = await context.params;
    const body = (await request.json()) as { ids?: string[] };
    if (!Array.isArray(body.ids)) return NextResponse.json({ error: "Missing order." }, { status: 400 });
    await reorderLookImages(id, body.ids);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return failure(error);
  }
}
