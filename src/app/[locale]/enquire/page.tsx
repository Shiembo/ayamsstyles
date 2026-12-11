import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EnquireForm } from "@/components/enquire-form";
import { PageIntro } from "@/components/page-intro";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "enquire" });
  return { title: t("title"), description: t("lede") };
}

export default async function EnquirePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("enquire");

  return (
    <div>
      <PageIntro title={t("title")} lede={t("lede")} />
      <div className="mx-auto max-w-xl px-5 pb-24 md:px-8">
        <EnquireForm />
      </div>
    </div>
  );
}
