import { randomUUID } from "crypto";

export function createId() {
  return randomUUID();
}

export function slugify(input: string) {
  const base = input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || "look";
}

export function uniqueSlug(title: string, taken: string[], current?: string) {
  const base = slugify(title);
  if (!taken.includes(base) || base === current) return base;
  let n = 2;
  while (taken.includes(`${base}-${n}`) && `${base}-${n}` !== current) n += 1;
  return `${base}-${n}`;
}
