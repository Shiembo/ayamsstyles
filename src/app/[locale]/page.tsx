import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { CoupleCard } from "@/components/couple-card";
import { HeroReel } from "@/components/hero-reel";
import { coverOf } from "@/components/look-card";
import { Reveal } from "@/components/reveal";
import { InstagramIcon } from "@/components/social-links";
import { getStore } from "@/lib/content";
import { portfolioOf } from "@/lib/portfolio";
import { bySort, text, type Category, type Locale, type Look } from "@/lib/types";

function publishedLooks(looks: Look[]) {
  return bySort(looks.filter((look) => look.published));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return { title: { absolute: "AYAMSSTYLES" }, description: t("description") };
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const portfolio = await getTranslations("portfolio");
  const store = await getStore();
  const looks = publishedLooks(store.looks);
  const folders = portfolioOf(store);
  const label = (category: Category) => portfolio(`categories.${category}`);
  const slides = looks.flatMap((look) => {
    const cover = coverOf(look);
    if (!cover || cover.kind !== "finished") return [];
    const couple = store.couples.find((item) => item.id === look.coupleId && item.published);
    return [
      {
        src: cover.path,
        alt: text(cover.alt, locale) || text(look.title, locale),
        href: couple ? `/portfolio/${couple.slug}` : `/work/${look.slug}`,
        label: couple ? `${text(couple.names, locale)} · ${label(look.category)}` : text(look.title, locale),
      },
    ];
  });
  const pair = looks.find((look) => {
    const images = bySort(look.images);
    return images.some((image) => image.kind === "sketch") && images.some((image) => image.kind === "finished");
  });
  const sketch = pair ? bySort(pair.images).find((image) => image.kind === "sketch") : undefined;
  const services = bySort(store.services.filter((service) => service.published)).slice(0, 3);
  const steps = bySort(store.process);
  const quotes = bySort(store.quotes.filter((quote) => quote.published)).slice(0, 3);
  const houses = store.settings.showCollaborators
    ? bySort(store.collaborators.filter((item) => item.published))
    : [];

  return (
    <div>
      <section className="bg-hero text-hero-fg">
        <div className="mx-auto grid max-w-6xl md:min-h-[calc(100svh-4rem)] md:grid-cols-[1.05fr_0.95fr]">
          <div className="order-1 flex flex-col justify-between px-5 py-8 md:px-8 md:py-10">
            <div className="arrive flex items-start justify-between gap-4 md:block">
              <p className="max-w-[12rem] text-[0.68rem] uppercase tracking-[0.28em] text-gold md:max-w-none">
                {text(store.story.locations, locale)}
              </p>
              {store.settings.instagramUrl ? (
                <a
                  href={store.settings.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="relative z-10 inline-flex shrink-0 items-center gap-2 border border-gold/50 px-3 py-2 text-[0.72rem] uppercase tracking-[0.22em] text-gold md:mt-4"
                >
                  <InstagramIcon className="h-4 w-4" />
                  Instagram
                </a>
              ) : null}
            </div>
            <h1 className="type-mast mt-8 md:mt-0">
              AYAMS
              <br />
              STYLES
            </h1>
            <div className="arrive mt-8 border-t border-gold/40 pt-6" style={{ animationDelay: "160ms" }}>
              <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-end sm:justify-between">
                <p className="max-w-sm text-sm leading-6">{text(store.story.tagline, locale)}</p>
                <Link href="/enquire" className="border-b border-gold pb-1 text-[0.72rem] uppercase tracking-[0.22em] text-gold">
                  {t("closing")}
                </Link>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/portrait.jpg"
                alt="AYAMS bridal stylist intro card"
                width={1350}
                height={1688}
                className="mt-6 h-auto w-full max-w-sm object-contain ring-1 ring-gold/70"
              />
            </div>
          </div>
          {slides.length ? (
            <div className="relative order-2 min-h-[78vw] md:min-h-0">
              <div className="absolute inset-5 md:inset-y-10 md:inset-x-8">
                <HeroReel slides={slides} />
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {pair && sketch ? (
        <section className="border-t border-line">
          <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-20">
            <p className="text-[0.68rem] uppercase tracking-[0.22em] text-muted">{t("fromPage")}</p>
            <div className="mt-10 grid items-start gap-10 md:grid-cols-[0.8fr_1.2fr]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={sketch.path}
                alt={text(sketch.alt, locale) || t("fromPage")}
                className="aspect-[4/5] w-full object-cover object-top"
              />
              <div>
                <p className="max-w-xl text-sm leading-7">{t("illustrationSnippet")}</p>
                <Link href="/illustrations" className="mt-6 inline-block text-[0.68rem] uppercase tracking-[0.16em] text-accent">
                  {t("illustrationLink")}
                </Link>
              </div>
            </div>
            <Link href="/portfolio" className="mt-12 inline-block border-b border-gold pb-1 text-[0.72rem] uppercase tracking-[0.22em] text-accent">
              {t("seePortfolios")}
            </Link>
          </div>
        </section>
      ) : null}

      {folders.length ? (
        <section className="border-t border-line">
          <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-20">
            <Reveal>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <p className="text-[0.68rem] uppercase tracking-[0.22em] text-muted">{t("selected")}</p>
                <Link href="/portfolio" className="text-[0.68rem] uppercase tracking-[0.16em] text-accent">
                  {t("allPortfolios")}
                </Link>
              </div>
              <ul className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-2">
                {folders.map(({ couple, weddings }) => (
                  <li key={couple.id}>
                    <CoupleCard couple={couple} weddings={weddings} locale={locale} label={label} />
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>
      ) : null}

      <section className="border-t border-line bg-surface">
        <div className="mx-auto max-w-6xl px-5 py-12 md:px-8 md:py-16">
          <Reveal>
            <p className="type-statement max-w-xl">{text(store.story.manifesto, locale)}</p>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-20">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <p className="text-[0.68rem] uppercase tracking-[0.22em] text-muted">{t("services")}</p>
              <Link href="/services" className="text-[0.68rem] uppercase tracking-[0.16em] text-accent">
                {t("allServices")}
              </Link>
            </div>
            <ul className="mt-10 grid gap-10 md:grid-cols-3">
              {services.map((service) => (
                <li key={service.id} className="border-t border-gold pt-6">
                  <h2 className="type-heading">{text(service.title, locale)}</h2>
                  <p className="mt-4 text-sm leading-7 text-muted">{text(service.body, locale)}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-20">
          <Reveal>
            <Link href="/process" className="text-[0.68rem] uppercase tracking-[0.22em] text-muted">
              {t("process")}
            </Link>
            <ol className="mt-10">
              {steps.map((step, index) => (
                <li key={step.id} className="grid gap-3 border-t border-line py-7 md:grid-cols-[6rem_1fr_1.4fr]">
                  <span className="text-xs tracking-[0.16em] text-gold">{String(index + 1).padStart(2, "0")}</span>
                  <h2 className="type-heading">{text(step.title, locale)}</h2>
                  <p className="text-sm leading-7 text-muted">{text(step.body, locale)}</p>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      {quotes.length ? (
        <section className="border-t border-line">
          <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">
            <p className="text-[0.68rem] uppercase tracking-[0.22em] text-muted">{t("words")}</p>
            <ul className="mt-10 grid gap-10 md:grid-cols-3">
              {quotes.map((quote) => (
                <li key={quote.id}>
                  <blockquote className="type-heading">{text(quote.quote, locale)}</blockquote>
                  <p className="mt-4 text-[0.68rem] uppercase tracking-[0.16em] text-muted">
                    {quote.name}
                    {text(quote.detail, locale) ? ` · ${text(quote.detail, locale)}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {houses.length ? (
        <section className="border-t border-line">
          <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">
            <p className="text-[0.68rem] uppercase tracking-[0.22em] text-muted">{t("houses")}</p>
            <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
              {houses.map((house) => (
                <li key={house.id} className="type-heading">
                  {house.url ? (
                    <a href={house.url} target="_blank" rel="noreferrer">
                      {house.name}
                    </a>
                  ) : (
                    house.name
                  )}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section className="bg-hero text-hero-fg">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-5 py-16 md:px-8 md:py-20">
          <Reveal>
            <h2 className="type-page max-w-xl">{t("closingTitle")}</h2>
            <p className="mt-4 max-w-md text-hero-fg/80">{t("closingBody")}</p>
            <Link href="/enquire" className="btn mt-8">
              {t("closing")}
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
