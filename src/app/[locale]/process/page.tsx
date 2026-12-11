import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageIntro } from "@/components/page-intro";
import { getStore } from "@/lib/content";
import { bySort, text, type Locale } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "process" });
  return { title: t("title"), description: t("lede") };
}

export default async function ProcessPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("process");
  const enquire = await getTranslations("services");
  const store = await getStore();

  return (
    <div>
      <PageIntro title={t("title")} lede={t("lede")} />
      <ol className="mx-auto max-w-6xl px-5 md:px-8">
        {bySort(store.process).map((step, index) => (
          <li key={step.id} className="grid gap-4 border-t border-line py-10 md:grid-cols-[6rem_1fr]">
            <span className="text-xs tracking-[0.16em] text-accent">{String(index + 1).padStart(2, "0")}</span>
            <div>
              <h2 className="type-heading">{text(step.title, locale)}</h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-muted">{text(step.body, locale)}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mx-auto max-w-6xl px-5 pt-10 pb-24 md:px-8">
        <Link href="/enquire" className="btn">
          {enquire("enquire")}
        </Link>
      </div>
    </div>
  );
}
