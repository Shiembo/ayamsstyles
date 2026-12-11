"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LanguageSwitch } from "./language-switch";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";

const links = [
  ["portfolio", "/portfolio"],
  ["illustrations", "/illustrations"],
  ["services", "/services"],
  ["process", "/process"],
  ["about", "/about"],
  ["policies", "/policies"],
  ["enquire", "/enquire"],
] as const;

export function SiteHeader() {
  const t = useTranslations("nav");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 md:px-8">
        <Link href="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <Logo size={36} className="ring-1 ring-line" />
          <span className="type-brand hidden xl:inline">AYAMSSTYLES</span>
        </Link>
        <nav className="hidden items-center gap-4 lg:flex xl:gap-5" aria-label="Primary">
          {links.map(([key, href]) => (
            <Link key={key} href={href} className="nav-link text-[0.62rem] uppercase tracking-[0.14em] xl:text-[0.68rem] xl:tracking-[0.16em]">
              {t(key)}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <LanguageSwitch />
          <ThemeToggle />
          <button
            type="button"
            className="icon-btn lg:hidden"
            aria-expanded={open}
            aria-label={open ? t("close") : t("menu")}
            onClick={() => setOpen((value) => !value)}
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
      </div>
      {open ? (
        <nav className="border-t border-line bg-bg px-5 py-8 lg:hidden" aria-label="Primary">
          <ul className="flex flex-col gap-5">
            {links.map(([key, href]) => (
              <li key={key}>
                <Link href={href} className="text-lg tracking-[0.08em]" onClick={() => setOpen(false)}>
                  {t(key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
