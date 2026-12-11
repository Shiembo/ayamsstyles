"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import type { Locale } from "@/lib/types";

const options = [
  { code: "en" as const, name: "English" },
  { code: "fr" as const, name: "Français" },
];

export function LanguageSwitch() {
  const t = useTranslations("language");
  const locale = useLocale();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const current = options.find((item) => item.code === locale) ?? options[0];

  useEffect(() => {
    if (!open) return;
    function onPointer(event: MouseEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function choose(next: Locale) {
    setOpen(false);
    if (next === locale) return;
    document.cookie = `ayams-locale=${next};path=/;max-age=31536000;samesite=lax`;
    const path = pathname === "/" ? "" : pathname;
    window.location.assign(`/${next}${path}${window.location.search}`);
  }

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={t("label")}
        onClick={() => setOpen((value) => !value)}
        className="flex h-9 items-center gap-2 border border-line px-2.5 text-[0.68rem] uppercase tracking-[0.14em]"
      >
        <span className="text-muted">{t("label")}</span>
        <span>{current.code}</span>
        <svg viewBox="0 0 12 12" aria-hidden="true" className={`h-2.5 w-2.5 transition ${open ? "rotate-180" : ""}`}>
          <path d="M2 4.2 6 8l4-3.8" fill="none" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      </button>
      {open ? (
        <ul role="listbox" aria-label={t("label")} className="absolute right-0 top-[calc(100%+0.4rem)] z-50 min-w-36 border border-line bg-bg py-1">
          {options.map((item) => (
            <li key={item.code}>
              <button
                type="button"
                role="option"
                aria-selected={locale === item.code}
                onClick={() => choose(item.code)}
                className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm ${locale === item.code ? "text-fg" : "text-muted hover:text-fg"}`}
              >
                {item.name}
                <span className="text-[0.68rem] uppercase tracking-[0.14em]">{item.code}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
