import { NextResponse } from "next/server";
import { adminEmail, SESSION_COOKIE, signSession } from "@/lib/auth";
import { sessionCookieOptions } from "@/lib/session";
import { isSupabaseConfigured, supabaseAnon } from "@/lib/supabase";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { email?: string; password?: string } | null;
  const email = body?.email?.trim().toLowerCase() ?? "";
  const password = body?.password ?? "";
  if (!email || !password || email !== adminEmail()) {
    return NextResponse.json({ error: "Those details are not recognised." }, { status: 401 });
  }

  if (isSupabaseConfigured()) {
    const { error } = await supabaseAnon().auth.signInWithPassword({ email, password });
    if (error) {
      return NextResponse.json({ error: "Those details are not recognised." }, { status: 401 });
    }
  } else if (password !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ error: "Those details are not recognised." }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, signSession(email), sessionCookieOptions());
  return response;
}
