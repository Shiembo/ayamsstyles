import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Logo } from "./logo";
import { SocialLinks } from "./social-links";
import type { Locale, Settings, Story } from "@/lib/types";
import { text } from "@/lib/types";

export async function SiteFooter({
  locale,
  settings,
  story,
}: {
  locale: Locale;
  settings: Settings;
  story: Story;
}) {
  const t = await getTranslations("footer");
  const year = new Date().getFullYear();
  const showHouses = settings.showCollaborators;
  const whatsappRoom = settings.showWhatsapp && settings.whatsappNumber.replace(/\D/g, "").length >= 8;

  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 md:grid-cols-[1.4fr_1fr] md:px-8">
        <div>
          <Logo size={64} className="ring-1 ring-line" />
          <p className="mt-4 max-w-xs text-sm leading-6">{text(story.tagline, locale)}</p>
          <p className="mt-3 text-sm text-muted">{text(story.locations, locale)}</p>
          {settings.enquiryEmail ? (
            <a href={`mailto:${settings.enquiryEmail}`} className="mt-4 inline-block text-sm">
              {settings.enquiryEmail}
            </a>
          ) : null}
        </div>
        <div className="flex flex-col gap-3 text-[0.72rem] uppercase tracking-[0.16em]">
          <Link href="/questions" className="hover:text-accent">
            {t("questions")}
          </Link>
          <Link href="/policies" className="hover:text-accent">
            {t("policies")}
          </Link>
          {showHouses ? (
            <Link href="/collaborators" className="hover:text-accent">
              {t("collaborators")}
            </Link>
          ) : null}
        </div>
      </div>
      <div className="border-t border-line">
        <div className={`mx-auto flex max-w-6xl flex-col items-center gap-4 px-5 py-5 text-[0.68rem] uppercase tracking-[0.16em] text-muted md:flex-row md:justify-between md:px-8 ${whatsappRoom ? "md:pr-24" : ""}`}>
          <p>
            AYAMSSTYLES {year}. {t("rights")}
          </p>
          <SocialLinks
            labelled
            instagramUrl={settings.instagramUrl}
            tiktokUrl={settings.tiktokUrl}
            instagramLabel={t("instagram")}
            tiktokLabel={t("tiktok")}
          />
        </div>
      </div>
    </footer>
  );
}
