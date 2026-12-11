import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageIntro } from "@/components/page-intro";
import { getStore } from "@/lib/content";
import { bySort, text, type Locale } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "services" });
  return { title: t("title"), description: t("lede") };
}

export default async function ServicesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("services");
  const store = await getStore();
  const services = bySort(store.services.filter((service) => service.published));

  return (
    <div>
      <PageIntro title={t("title")} lede={t("lede")} />
      <ul className="mx-auto max-w-6xl px-5 pb-24 md:px-8">
        {services.map((service, index) => (
          <li key={service.id} className="grid gap-6 border-t border-line py-10 md:grid-cols-[5rem_1fr_auto]">
            <span className="text-xs tracking-[0.16em] text-accent">{String(index + 1).padStart(2, "0")}</span>
            <div>
              <h2 className="type-heading">{text(service.title, locale)}</h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-muted">{text(service.body, locale)}</p>
              <p className="mt-4 text-[0.68rem] uppercase tracking-[0.16em] text-accent">
                {service.showPrice && text(service.price, locale) ? text(service.price, locale) : t("uponRequest")}
              </p>
            </div>
            <Link href="/enquire" className="btn-line w-fit self-start">
              {t("enquire")}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
