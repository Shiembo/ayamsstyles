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
  const lookT = await getTranslations("look");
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
          const sketches = images.filter((image) => image.kind === "sketch");
          const finished = images.filter((image) => image.kind === "finished");
          return (
            <section key={look.id} className="border-t border-line py-12">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="type-heading">{t(`categories.${look.category}`)}</h2>
                  {look.city || look.year ? (
                    <p className="mt-2 text-sm text-muted">{[look.city, look.year].filter(Boolean).join(" · ")}</p>
                  ) : null}
                </div>
                <Link href={`/work/${look.slug}`} className="text-[0.68rem] uppercase tracking-[0.16em] text-accent">
                  {t("open")}
                </Link>
              </div>
              {sketches.length ? (
                <div className="mt-8">
                  <p className="mb-4 text-[0.68rem] uppercase tracking-[0.16em] text-muted">{lookT("thePage")}</p>
                  <ul className={`grid gap-6 ${sketches.length > 1 ? "sm:grid-cols-2" : "max-w-md"}`}>
                    {sketches.map((image) => (
                      <li key={image.id}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={image.path} alt={text(image.alt, locale) || name} className="aspect-[3/4] w-full object-cover object-top" />
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {finished.length ? (
                <ul className={`grid gap-6 ${finished.length > 1 ? "sm:grid-cols-2" : "max-w-md"} ${sketches.length ? "mt-4" : "mt-8"}`}>
                  {finished.map((image) => (
                    <li key={image.id}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={image.path} alt={text(image.alt, locale) || name} className="aspect-[3/4] w-full object-cover object-top" />
                    </li>
                  ))}
                </ul>
              ) : null}
              {text(look.story, locale) ? <p className="mt-6 max-w-xl text-sm leading-7 text-muted">{text(look.story, locale)}</p> : null}
            </section>
          );
        })}
      </div>
    </article>
  );
}
