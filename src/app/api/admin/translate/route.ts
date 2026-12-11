import { NextResponse } from "next/server";
import { denyGuest, failure } from "@/lib/http";
import { translateMany } from "@/lib/translate";

export async function POST(request: Request) {
  const denied = await denyGuest();
  if (denied) return denied;
  try {
    const body = (await request.json()) as { texts?: unknown };
    if (!Array.isArray(body.texts) || body.texts.some((item) => typeof item !== "string") || body.texts.length > 40) {
      return NextResponse.json({ error: "Nothing to translate." }, { status: 400 });
    }
    const texts = await translateMany(body.texts as string[]);
    return NextResponse.json({ texts });
  } catch (error) {
    return failure(error);
  }
}
