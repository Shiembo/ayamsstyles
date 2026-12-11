import { coverOf } from "@/components/look-card";
import { bySort, categories, type Category, type Couple, type Locale, type Look, type Store } from "@/lib/types";
import { text } from "@/lib/types";

export function weddingsFor(looks: Look[], coupleId: string) {
  const rank = new Map(categories.map((category, index) => [category, index]));
  return looks
    .filter((look) => look.published && look.coupleId === coupleId)
    .sort((a, b) => (rank.get(a.category) ?? 99) - (rank.get(b.category) ?? 99) || a.sort - b.sort);
}

export function portfolioOf(store: Store) {
  const published = bySort(store.couples.filter((couple) => couple.published));
  return published
    .map((couple) => ({ couple, weddings: weddingsFor(store.looks, couple.id) }))
    .filter((folder) => folder.weddings.length);
}

export function folderCover(weddings: Look[]) {
  for (const look of weddings) {
    const cover = coverOf(look);
    if (cover) return cover;
  }
  return undefined;
}

export function folderLine(weddings: Look[], label: (category: Category) => string) {
  const kinds = [...new Set(weddings.map((look) => look.category))];
  const places = [...new Set(weddings.map((look) => look.city).filter(Boolean))];
  const years = [...new Set(weddings.map((look) => look.year).filter((year): year is number => year !== null))];
  return {
    kinds: kinds.map((kind) => label(kind)).join(" · "),
    place: [...places, ...years].join(" · "),
  };
}

export function coupleName(couple: Couple, locale: Locale) {
  return text(couple.names, locale);
}
