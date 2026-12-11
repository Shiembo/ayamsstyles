import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageIntro } from "@/components/page-intro";
import { getStore } from "@/lib/content";
import { bySort, text, type Locale } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "collaborators" });
  return { title: t("title"), description: t("lede") };
}

export default async function CollaboratorsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("collaborators");
  const store = await getStore();
  if (!store.settings.showCollaborators) notFound();
  const people = bySort(store.collaborators.filter((item) => item.published));

  return (
    <div>
      <PageIntro title={t("title")} lede={t("lede")} />
      {people.length ? (
        <ul className="mx-auto max-w-6xl px-5 pb-24 md:px-8">
          {people.map((person) => (
            <li key={person.id} className="grid gap-2 border-t border-line py-7 md:grid-cols-[1.2fr_1fr]">
              <h2 className="type-heading">
                {person.url ? (
                  <a href={person.url} target="_blank" rel="noreferrer">
                    {person.name}
                  </a>
                ) : (
                  person.name
                )}
              </h2>
              <p className="text-sm text-muted">{text(person.role, locale)}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="type-statement mx-auto max-w-6xl px-5 pb-24 md:px-8">{t("empty")}</p>
      )}
    </div>
  );
}
