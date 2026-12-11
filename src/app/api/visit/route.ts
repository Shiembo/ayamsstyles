import { NextResponse } from "next/server";
import { recordVisit } from "@/lib/visits";

const hits = new Map<string, number[]>();

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { path?: unknown; visitor?: unknown } | null;
  const pagePath = String(body?.path ?? "");
  const visitor = String(body?.visitor ?? "");
  if (!/^\/(en|fr)(\/[a-z0-9-]+)*$/.test(pagePath) || pagePath.length > 120) {
    return NextResponse.json({ ok: true });
  }
  if (!/^[0-9a-f-]{36}$/i.test(visitor)) {
    return NextResponse.json({ ok: true });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((time) => now - time < 60_000);
  if (recent.length >= 40) return NextResponse.json({ ok: true });
  recent.push(now);
  hits.set(ip, recent);

  await recordVisit(pagePath, visitor);
  return NextResponse.json({ ok: true });
}
