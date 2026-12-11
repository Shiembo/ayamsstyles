import type { MetadataRoute } from "next";
import { getStore } from "@/lib/content";
import { routing } from "@/i18n/routing";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const store = await getStore();
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const paths = ["", "/portfolio", "/illustrations", "/services", "/process", "/about", "/questions", "/policies", "/enquire"];
  if (store.settings.showCollaborators) paths.push("/collaborators");
  const entries: MetadataRoute.Sitemap = [];
  for (const locale of routing.locales) {
    for (const path of paths) {
      entries.push({ url: `${base}/${locale}${path}`, lastModified: new Date() });
    }
    for (const couple of store.couples.filter((item) => item.published)) {
      entries.push({ url: `${base}/${locale}/portfolio/${couple.slug}`, lastModified: new Date() });
    }
    for (const look of store.looks.filter((item) => item.published)) {
      entries.push({ url: `${base}/${locale}/work/${look.slug}`, lastModified: new Date() });
    }
  }
  return entries;
}
