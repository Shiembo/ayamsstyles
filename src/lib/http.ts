import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/session";

export async function denyGuest() {
  const admin = await getAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  return null;
}

export function failure(error: unknown) {
  const message = error instanceof Error ? error.message : "The studio could not save that.";
  return NextResponse.json({ error: message }, { status: 400 });
}
