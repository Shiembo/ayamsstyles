import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { AdminShell } from "@/components/admin/shell";
import { getAdmin } from "@/lib/session";
import type { Locale } from "@/lib/types";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const path = (await headers()).get("x-ayams-path") ?? "";
  const admin = await getAdmin();
  const isLogin = path.startsWith("/admin/login");
  if (!isLogin && !admin) redirect("/admin/login");
  if (!admin || isLogin) return children;
  const cookie = (await cookies()).get("ayams-locale")?.value;
  const locale: Locale = cookie === "fr" ? "fr" : "en";
  const messages = (await import(`../../messages/${locale}.json`)).default;
  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <AdminShell locale={locale}>{children}</AdminShell>
    </NextIntlClientProvider>
  );
}
