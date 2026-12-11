import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getStore } from "@/lib/content";
import { coupleName, weddingsFor } from "@/lib/portfolio";
import { bySort, text, type Locale } from "@/lib/types";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const t = await getTranslations({ locale, namespace: "notFound" });
  const store = await getStore();
  const couple = store.couples.find((item) => item.slug === slug && item.published);
  if (!couple || !weddingsFor(store.looks, couple.id).length) return { title: t("title") };
  return { title: coupleName(couple, locale as Locale) };
}

export default async function CouplePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("portfolio");
  const store = await getStore();
  const couple = store.couples.find((item) => item.slug === slug && item.published);
  const weddings = couple ? weddingsFor(store.looks, couple.id) : [];
  if (!couple || !weddings.length) notFound();
  const name = coupleName(couple, locale);

  return (
    <article>
      <header className="mx-auto max-w-6xl px-5 pb-4 pt-12 md:px-8 md:pt-16">
        <p className="text-[0.68rem] uppercase tracking-[0.2em] text-accent">{t("title")}</p>
        <h1 className="type-page mt-3">{name}</h1>
        <p className="mt-4 text-sm text-muted">
          {weddings.length} {t("weddings")}
        </p>
      </header>
      <div className="mx-auto max-w-6xl px-5 pb-24 md:px-8">
        {weddings.map((look) => {
          const images = bySort(look.images);
          const cover = images.find((image) => image.kind === "finished") ?? images[0];
          return (
            <section key={look.id} className="border-t border-line py-12">
              <h2 className="type-heading">{text(look.title, locale)}</h2>
              <p className="mt-2 text-sm text-muted">
                {[t(`categories.${look.category}`), look.city, look.year].filter(Boolean).join(" · ")}
              </p>
              {cover ? (
                <Link href={`/work/${look.slug}`} className="mt-8 block max-w-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cover.path}
                    alt={text(cover.alt, locale) || name}
                    className="aspect-[3/4] w-full object-cover object-top"
                  />
                </Link>
              ) : null}
            </section>
          );
        })}
      </div>
    </article>
  );
}
