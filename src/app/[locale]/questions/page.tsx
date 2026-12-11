import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageIntro } from "@/components/page-intro";
import { getStore } from "@/lib/content";
import { bySort, text, type Locale } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "questions" });
  return { title: t("title"), description: t("lede") };
}

export default async function QuestionsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("questions");
  const store = await getStore();
  const questions = bySort(store.questions.filter((item) => item.published));

  return (
    <div>
      <PageIntro title={t("title")} lede={t("lede")} />
      <div className="mx-auto max-w-3xl px-5 pb-24 md:px-8">
        <div className="border-b border-line">
        {questions.map((item) => (
          <details key={item.id} className="group border-t border-line py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 type-heading [&::-webkit-details-marker]:hidden">
              <span>{text(item.question, locale)}</span>
              <span aria-hidden="true" className="text-lg leading-none text-gold group-open:hidden">
                +
              </span>
              <span aria-hidden="true" className="hidden text-lg leading-none text-gold group-open:inline">
                –
              </span>
            </summary>
            <p className="mt-4 max-w-xl text-sm leading-7 text-muted">{text(item.answer, locale)}</p>
          </details>
        ))}
        </div>
      </div>
    </div>
  );
}
