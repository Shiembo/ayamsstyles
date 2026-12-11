import type { Localized } from "@/lib/types";

function isLocalized(value: object): value is Localized {
  const record = value as Record<string, unknown>;
  return typeof record.en === "string" && typeof record.fr === "string" && Object.keys(record).length === 2;
}

export async function fillFrench<T>(value: T): Promise<{ value: T; count: number; failed: boolean }> {
  const copy = structuredClone(value);
  const slots: Localized[] = [];

  function walk(node: unknown) {
    if (!node || typeof node !== "object") return;
    if (isLocalized(node)) {
      if (node.en.trim() && !node.fr.trim()) slots.push(node);
      return;
    }
    if (Array.isArray(node)) {
      node.forEach(walk);
      return;
    }
    Object.values(node).forEach(walk);
  }

  walk(copy);
  if (!slots.length) return { value: copy, count: 0, failed: false };

  const response = await fetch("/api/admin/translate", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ texts: slots.map((slot) => slot.en) }),
  });
  const body = (await response.json().catch(() => null)) as { texts?: string[]; error?: string } | null;
  if (!response.ok || !body?.texts || body.texts.length !== slots.length) {
    return { value: copy, count: 0, failed: true };
  }
  slots.forEach((slot, index) => {
    slot.fr = body.texts?.[index] || slot.en;
  });
  return { value: copy, count: slots.length, failed: false };
}

export function savedMessage(count: number, failed: boolean) {
  if (failed) return "Saved. French could not be filled this time. Your English is kept.";
  if (count) return "Saved. French was filled from your English.";
  return "Saved.";
}
