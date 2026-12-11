import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageIntro, Prose } from "@/components/page-intro";
import { getStore } from "@/lib/content";
import { bySort, text, type Locale, type Look } from "@/lib/types";

function illustrationLooks(looks: Look[]) {
  return bySort(looks.filter((look) => look.published && look.images.some((image) => image.kind === "sketch")));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "illustrations" });
  return { title: t("title"), description: t("lede") };
}

export default async function IllustrationsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("illustrations");
  const lookT = await getTranslations("look");
  const store = await getStore();
  const looks = illustrationLooks(store.looks);

  return (
    <div>
      <PageIntro title={t("title")} lede={t("lede")} />
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="max-w-4xl">
          <Prose value={text(store.illustrations.body, locale) || t("body")} />
        </div>
        {store.illustrations.images.length ? (
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {bySort(store.illustrations.images).map((image) => (
              <li key={image.id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image.path} alt={text(image.alt, locale) || t("title")} className="aspect-[4/5] w-full object-cover" />
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-20">
        {looks.map((look) => {
          const images = bySort(look.images);
          const sketches = images.filter((image) => image.kind === "sketch");
          const finished = images.filter((image) => image.kind === "finished");
          const couple = store.couples.find((item) => item.id === look.coupleId && item.published);
          return (
            <section key={look.id} className="mt-16 first:mt-0">
              <div className="grid gap-8 md:grid-cols-2">
                {sketches.map((image) => (
                  <figure key={image.id}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={image.path} alt={text(image.alt, locale) || t("title")} className="aspect-[4/5] w-full object-cover" />
                    <figcaption className="mt-3 text-[0.68rem] uppercase tracking-[0.16em] text-muted">{lookT("thePage")}</figcaption>
                  </figure>
                ))}
                {finished.map((image) => (
                  <figure key={image.id}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={image.path} alt={text(image.alt, locale) || t("title")} className="aspect-[4/5] w-full object-cover" />
                    <figcaption className="mt-3 text-[0.68rem] uppercase tracking-[0.16em] text-muted">{lookT("theDay")}</figcaption>
                  </figure>
                ))}
              </div>
              {couple ? (
                <Link href={`/portfolio/${couple.slug}`} className="mt-8 inline-block text-[0.68rem] uppercase tracking-[0.16em] text-accent">
                  {text(couple.names, locale)}
                </Link>
              ) : null}
            </section>
          );
        })}
      </div>
    </div>
  );
}
