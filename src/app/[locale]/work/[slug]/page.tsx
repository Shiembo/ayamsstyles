import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getStore } from "@/lib/content";
import { coupleName } from "@/lib/portfolio";
import { bySort, text, type Locale } from "@/lib/types";
import { PhotoGallery } from "@/components/photo-gallery";
import { Prose } from "@/components/page-intro";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const t = await getTranslations({ locale, namespace: "notFound" });
  const store = await getStore();
  const look = store.looks.find((item) => item.slug === slug && item.published);
  if (!look) return { title: t("title") };
  return { title: text(look.title, locale as Locale), description: text(look.story, locale as Locale) };
}

export default async function LookPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("look");
  const categories = await getTranslations("portfolio.categories");
  const store = await getStore();
  const look = store.looks.find((item) => item.slug === slug && item.published);
  if (!look) notFound();
  const couple = store.couples.find((item) => item.id === look.coupleId && item.published);

  const images = bySort(look.images).filter((image) => image.kind === "finished");
  const gallery = (images.length ? images : bySort(look.images)).map((image) => ({
    src: image.path,
    alt: text(image.alt, locale) || text(look.title, locale),
  }));
  const credits = bySort(look.credits);

  return (
    <article>
      <header className="mx-auto max-w-6xl px-5 pb-8 pt-12 md:px-8 md:pt-16">
        {couple ? (
          <Link href={`/portfolio/${couple.slug}`} className="text-[0.68rem] uppercase tracking-[0.2em] text-accent">
            {coupleName(couple, locale)}
          </Link>
        ) : null}
        <p className={`text-[0.68rem] uppercase tracking-[0.2em] text-muted ${couple ? "mt-3" : ""}`}>{categories(look.category)}</p>
        <h1 className="type-page mt-3">{text(look.title, locale)}</h1>
        {look.city || look.year ? (
          <p className="mt-5 text-sm text-muted">{[look.city, look.year].filter(Boolean).join(" · ")}</p>
        ) : null}
      </header>

      {gallery.length ? (
        <div className="mx-auto max-w-3xl px-5 md:px-8">
          <PhotoGallery images={gallery} labels={{ close: t("close"), previous: t("previous"), next: t("next") }} />
        </div>
      ) : null}

      {text(look.story, locale) ? (
        <section className="mx-auto max-w-3xl px-5 py-16 md:px-8">
          <h2 className="text-[0.68rem] uppercase tracking-[0.2em] text-muted">{t("story")}</h2>
          <div className="mt-6">
            <Prose value={text(look.story, locale)} />
          </div>
        </section>
      ) : null}

      {credits.length ? (
        <section className="mx-auto max-w-6xl px-5 pb-24 md:px-8">
          <h2 className="text-[0.68rem] uppercase tracking-[0.2em] text-muted">{t("credits")}</h2>
          <dl className="mt-6 grid gap-6 sm:grid-cols-2 md:grid-cols-3">
            {credits.map((credit) => (
              <div key={credit.id} className="border-t border-line pt-4">
                <dt className="text-[0.68rem] uppercase tracking-[0.16em] text-muted">{text(credit.role, locale)}</dt>
                <dd className="type-heading mt-2">
                  {credit.url ? (
                    <a href={credit.url} target="_blank" rel="noreferrer">
                      {credit.name}
                    </a>
                  ) : (
                    credit.name
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}
    </article>
  );
}
