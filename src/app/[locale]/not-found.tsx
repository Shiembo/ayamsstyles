import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations("notFound");
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-3xl flex-col justify-center px-5 py-24">
      <h1 className="type-page">{t("title")}</h1>
      <p className="mt-4 text-sm text-muted">{t("body")}</p>
      <Link href="/" className="btn mt-8 w-fit">
        {t("home")}
      </Link>
    </div>
  );
}
