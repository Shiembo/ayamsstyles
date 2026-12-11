import { NextResponse } from "next/server";
import { addEnquiry, getStore, updateEnquiryStatus } from "@/lib/content";
import { createId } from "@/lib/ids";
import { sendEnquiryEmails } from "@/lib/email";
import type { Locale } from "@/lib/types";

const hits = new Map<string, number[]>();

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Please complete the form." }, { status: 400 });
  if (String(body.website ?? "").trim()) return NextResponse.json({ ok: true });

  const name = String(body.name ?? "").trim().slice(0, 120);
  const email = String(body.email ?? "").trim().slice(0, 200);
  const message = String(body.message ?? "").trim().slice(0, 5000);
  if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Please add your name, email, and a message." }, { status: 400 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((time) => now - time < 60_000);
  if (recent.length >= 5) {
    return NextResponse.json({ error: "Please wait a moment and try again." }, { status: 429 });
  }
  recent.push(now);
  hits.set(ip, recent);

  const locale: Locale = body.locale === "fr" ? "fr" : "en";
  const enquiry = {
    id: createId(),
    createdAt: new Date().toISOString(),
    name,
    email,
    phone: String(body.phone ?? "").trim().slice(0, 40),
    weddingDate: String(body.weddingDate ?? "").trim().slice(0, 20),
    city: String(body.city ?? "").trim().slice(0, 120),
    need: String(body.need ?? "").trim().slice(0, 160),
    message,
    locale,
    emailStatus: "not_configured" as const,
    emailError: "",
  };

  const store = await getStore();
  await addEnquiry(enquiry);
  const result = await sendEnquiryEmails(enquiry, store.settings);
  await updateEnquiryStatus(enquiry.id, result.emailStatus, result.emailError);
  return NextResponse.json({ ok: true });
}
