import { NextResponse } from "next/server";
import { saveLook } from "@/lib/content";
import { createId } from "@/lib/ids";
import { denyGuest, failure } from "@/lib/http";
import { asLook } from "@/lib/parse";

export async function POST(request: Request) {
  const denied = await denyGuest();
  if (denied) return denied;
  try {
    const body = await request.json();
    const id = createId();
    await saveLook(asLook(body, id));
    return NextResponse.json({ id });
  } catch (error) {
    return failure(error);
  }
}
