import { NextResponse } from "next/server";
import { addIllustrationImages } from "@/lib/content";
import { denyGuest, failure } from "@/lib/http";

export async function POST(request: Request) {
  const denied = await denyGuest();
  if (denied) return denied;
  try {
    const form = await request.formData();
    const files = form.getAll("files").filter((item): item is File => item instanceof File && item.size > 0);
    const prepared = await Promise.all(
      files.map(async (file) => ({
        bytes: Buffer.from(await file.arrayBuffer()),
        type: file.type,
        name: file.name,
      })),
    );
    const images = await addIllustrationImages(prepared);
    return NextResponse.json({ images });
  } catch (error) {
    return failure(error);
  }
}
