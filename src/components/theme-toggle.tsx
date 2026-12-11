"use client";

import { useTranslations } from "next-intl";

export function ThemeToggle() {
  const t = useTranslations("theme");

  function toggle() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("ayams-theme", next ? "dark" : "light");
  }

  return (
    <button type="button" onClick={toggle} className="icon-btn">
      <span className="dark:hidden">
        <span className="sr-only">{t("toDark")}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7">
          <path d="M21 14.5A8.5 8.5 0 1 1 9.5 3 7 7 0 0 0 21 14.5Z" />
        </svg>
      </span>
      <span className="hidden dark:inline-flex">
        <span className="sr-only">{t("toLight")}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2.5v2.2M12 19.3v2.2M4.8 4.8l1.6 1.6M17.6 17.6l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.8 19.2l1.6-1.6M17.6 6.4l1.6-1.6" />
        </svg>
      </span>
    </button>
  );
}
