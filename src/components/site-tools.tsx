"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

const consentKey = "ayams-consent";
const visitorKey = "ayams-visitor";
const consentEvent = "ayams-consent-change";

type Choice = "yes" | "no" | "ask" | "unknown";

function readChoice(): Choice {
  const saved = localStorage.getItem(consentKey);
  return saved === "yes" || saved === "no" ? saved : "ask";
}

function subscribe(onStoreChange: () => void) {
  window.addEventListener(consentEvent, onStoreChange);
  return () => window.removeEventListener(consentEvent, onStoreChange);
}

function remember(value: "yes" | "no") {
  localStorage.setItem(consentKey, value);
  document.cookie = `ayams_consent=${value}; Path=/; Max-Age=31536000; SameSite=Lax`;
  if (value === "no") localStorage.removeItem(visitorKey);
  window.dispatchEvent(new Event(consentEvent));
}

export function SiteTools({
  showWhatsapp,
  whatsappNumber,
}: {
  showWhatsapp: boolean;
  whatsappNumber: string;
}) {
  const t = useTranslations("cookies");
  const pathname = usePathname();
  const choice = useSyncExternalStore(subscribe, readChoice, (): Choice => "unknown");
  const digits = whatsappNumber.replace(/[^\d]/g, "");
  const home = pathname === "/en" || pathname === "/fr";
  const showButton = showWhatsapp && digits.length >= 8 && home;

  useEffect(() => {
    if (choice !== "yes") return;
    let visitor = localStorage.getItem(visitorKey);
    if (!visitor) {
      visitor = crypto.randomUUID();
      localStorage.setItem(visitorKey, visitor);
    }
    void fetch("/api/visit", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ path: pathname, visitor }),
    });
  }, [choice, pathname]);

  return (
    <>
      {showButton ? (
        <a
          href={`https://wa.me/${digits}`}
          target="_blank"
          rel="noreferrer"
          aria-label="WhatsApp"
          className={`fixed right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-hero text-gold shadow-lg ring-1 ring-gold ${choice === "ask" ? "bottom-28" : "bottom-5"}`}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="currentColor">
            <path d="M12.04 3C7.31 3 3.48 6.83 3.48 11.56c0 1.5.39 2.96 1.14 4.25L3 21l5.32-1.39a8.5 8.5 0 0 0 3.72.86h.01c4.73 0 8.56-3.83 8.56-8.56C20.6 6.83 16.77 3 12.04 3Zm4.9 12.16c-.2.57-1.18 1.09-1.64 1.16-.42.06-.96.09-1.55-.1-.36-.11-.82-.27-1.41-.53-2.48-1.07-4.1-3.57-4.22-3.74-.12-.16-1.01-1.34-1.01-2.56s.64-1.82.86-2.07c.22-.25.48-.31.64-.31h.46c.15 0 .34-.06.53.4.2.48.67 1.66.73 1.78.06.12.1.27.02.43-.08.16-.12.27-.24.41-.12.14-.25.32-.36.43-.12.12-.24.24-.1.47.14.23.62 1.02 1.33 1.66.92.82 1.69 1.07 1.93 1.19.24.12.38.1.52-.06.14-.16.6-.7.76-.94.16-.24.32-.2.54-.12.22.08 1.4.66 1.64.78.24.12.4.18.46.28.06.1.06.58-.14 1.15Z" />
          </svg>
        </a>
      ) : null}
      {choice === "ask" ? (
        <div className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-bg/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-xl text-sm leading-6 text-muted">{t("body")}</p>
            <div className="flex gap-3">
              <button
                type="button"
                className="btn"
                onClick={() => remember("yes")}
              >
                {t("accept")}
              </button>
              <button
                type="button"
                className="btn-line"
                onClick={() => remember("no")}
              >
                {t("decline")}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
