import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageIntro, Prose } from "@/components/page-intro";
import { getStore } from "@/lib/content";
import { bySort, text, type Locale } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "policies" });
  return { title: t("title"), description: t("lede") };
}

export default async function PoliciesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("policies");
  const store = await getStore();

  return (
    <div>
      <PageIntro title={t("title")} lede={t("lede")} />
      <div className="mx-auto max-w-3xl px-5 pb-24 md:px-8">
        {store.story.policiesDraft ? (
          <p className="mb-10 border border-line px-4 py-3 text-sm text-muted">{t("draft")}</p>
        ) : null}
        {bySort(store.policies).map((section) => (
          <section key={section.id} className="border-t border-line py-8">
            <h2 className="type-heading">{text(section.title, locale)}</h2>
            <div className="mt-4">
              <Prose value={text(section.body, locale)} />
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
