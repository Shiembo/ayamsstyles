import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CoupleCard } from "@/components/couple-card";
import { PageIntro } from "@/components/page-intro";
import { getStore } from "@/lib/content";
import { portfolioOf } from "@/lib/portfolio";
import type { Category, Locale } from "@/lib/types";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "portfolio" });
  return { title: t("title"), description: t("lede") };
}

export default async function PortfolioPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("portfolio");
  const store = await getStore();
  const folders = portfolioOf(store);
  const label = (category: Category) => t(`categories.${category}`);

  return (
    <div>
      <PageIntro title={t("title")} lede={t("lede")} />
      {folders.length ? (
        <ul className="mx-auto grid max-w-6xl gap-x-6 gap-y-14 px-5 pb-24 md:grid-cols-2 md:px-8">
          {folders.map(({ couple, weddings }) => (
            <li key={couple.id}>
              <CoupleCard couple={couple} weddings={weddings} locale={locale} label={label} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="type-statement mx-auto max-w-6xl px-5 py-16 md:px-8">{t("empty")}</p>
      )}
    </div>
  );
}
