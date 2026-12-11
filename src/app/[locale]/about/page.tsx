import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageIntro, Prose } from "@/components/page-intro";
import { getStore } from "@/lib/content";
import { text, type Locale } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });
  return { title: t("title"), description: t("lede") };
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("about");
  const enquire = await getTranslations("services");
  const store = await getStore();

  return (
    <div>
      <PageIntro title={t("title")} lede={t("lede")} />
      <div className="mx-auto max-w-3xl px-5 pb-24 md:px-8">
        <Prose value={text(store.story.about, locale)} />
        <Link href="/enquire" className="btn mt-10">
          {enquire("enquire")}
        </Link>
      </div>
    </div>
  );
}
