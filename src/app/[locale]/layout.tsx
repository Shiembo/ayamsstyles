import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { BackButton } from "@/components/back-button";
import { SetLang } from "@/components/set-lang";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SiteTools } from "@/components/site-tools";
import { routing } from "@/i18n/routing";
import { getStore } from "@/lib/content";
import type { Locale } from "@/lib/types";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const messages = await getMessages();
  const t = await getTranslations();
  const store = await getStore();

  return (
    <NextIntlClientProvider messages={messages}>
      <SetLang locale={locale} />
      <SiteHeader />
      <div className="fixed left-4 top-[4.6rem] z-30 md:left-8">
        <BackButton label={t("back")} fallback={`/${locale}`} hideOnHome />
      </div>
      <main className="min-h-screen pt-16">{children}</main>
      <SiteFooter locale={locale as Locale} settings={store.settings} story={store.story} />
      <SiteTools showWhatsapp={store.settings.showWhatsapp} whatsappNumber={store.settings.whatsappNumber} />
    </NextIntlClientProvider>
  );
}
