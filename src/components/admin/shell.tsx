"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { AdminLanguage } from "@/components/admin/admin-language";
import { BackButton } from "@/components/back-button";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import type { Locale } from "@/lib/types";

const links = [
  ["/admin", "overview"],
  ["/admin/couples", "portfolios"],
  ["/admin/looks", "weddings"],
  ["/admin/services", "services"],
  ["/admin/process", "process"],
  ["/admin/story", "story"],
  ["/admin/illustrations", "illustrations"],
  ["/admin/questions", "questions"],
  ["/admin/policies", "policies"],
  ["/admin/quotes", "words"],
  ["/admin/collaborators", "houses"],
  ["/admin/enquiries", "enquiries"],
  ["/admin/settings", "settings"],
] as const;

export function AdminShell({ children, locale }: { children: React.ReactNode; locale: Locale }) {
  const t = useTranslations("admin");
  const back = useTranslations();
  const router = useRouter();
  const path = usePathname();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const open = menuPath === path;

  async function signOut() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-bg text-fg md:flex-row">
      <header className="flex h-14 shrink-0 items-center justify-between bg-hero px-4 text-hero-fg md:hidden">
        <Link href="/admin" className="flex items-center gap-3">
          <Logo size={32} />
          <span className="text-sm tracking-[0.08em]">AYAMSSTYLES</span>
        </Link>
        <div className="flex items-center gap-2">
          <AdminLanguage locale={locale} compact />
          <ThemeToggle />
          <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center border border-gold/50"
          aria-expanded={open}
          aria-label={open ? t("close") : t("menu")}
          onClick={() => setMenuPath(open ? null : path)}
        >
          {open ? (
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          )}
        </button>
        </div>
      </header>
      {open ? <button type="button" className="fixed inset-0 z-40 bg-black/40 md:hidden" aria-label="Close" onClick={() => setMenuPath(null)} /> : null}
      <aside className={`${open ? "flex" : "hidden"} fixed inset-y-0 left-0 z-50 w-64 flex-col border-r border-line bg-bg md:static md:flex md:h-dvh md:w-56`}>
        <Link href="/admin" className="flex items-center gap-3 px-4 py-5" onClick={() => setMenuPath(null)}>
          <Logo size={40} className="ring-1 ring-gold" />
          <span>
            <span className="type-brand block">AYAMSSTYLES</span>
            <span className="text-[0.68rem] uppercase tracking-[0.16em] text-muted">{t("studio")}</span>
          </span>
        </Link>
        <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3" aria-label="Studio">
          {links.map(([href, label]) => {
            const active = href === "/admin" ? path === "/admin" : path.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`px-3 py-3 text-sm ${active ? "bg-surface text-fg" : "text-muted"}`}
                aria-current={active ? "page" : undefined}
                onClick={() => setMenuPath(null)}
              >
                {t(label)}
              </Link>
            );
          })}
        </nav>
        <div className="flex flex-col gap-3 border-t border-line px-4 py-4 pb-8 text-[0.68rem] uppercase tracking-[0.14em]">
          <div className="mb-3 hidden items-center gap-2 md:flex">
            <AdminLanguage locale={locale} />
            <ThemeToggle />
          </div>
          <Link href={`/${locale}`}>{t("viewSite")}</Link>
          <button type="button" className="w-fit text-left" onClick={signOut}>
            {t("signOut")}
          </button>
        </div>
      </aside>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-8">
        <div className="mb-6">
          <BackButton label={back("back")} fallback="/admin" />
        </div>
        {children}
      </div>
    </div>
  );
}
