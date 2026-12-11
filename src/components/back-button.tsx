"use client";

import { usePathname, useRouter } from "next/navigation";

export function BackButton({
  label,
  fallback,
  hideOnHome = false,
}: {
  label: string;
  fallback: string;
  hideOnHome?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const onHome = pathname === "/" || pathname === "/en" || pathname === "/fr";
  if (hideOnHome && onHome) return null;

  function goBack() {
    if (window.history.length > 1) {
      router.back();
      return;
    }
    router.push(fallback);
  }

  return (
    <button
      type="button"
      onClick={goBack}
      className="inline-flex items-center gap-2 border border-line bg-bg/90 px-3 py-2 text-[0.68rem] uppercase tracking-[0.16em] text-fg backdrop-blur-md hover:border-gold md:hidden"
    >
      <svg viewBox="0 0 16 16" aria-hidden="true" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M10 3.5 5.5 8 10 12.5" />
      </svg>
      {label}
    </button>
  );
}
