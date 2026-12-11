"use client";

import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";

export type HeroSlide = {
  src: string;
  alt: string;
  href: string;
  label: string;
};

export function HeroReel({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const indexRef = useRef(0);
  const paused = useRef(false);

  function go(next: number) {
    const current = indexRef.current;
    if (slides.length < 2 || next === current) return;
    setLeaving(current);
    indexRef.current = next;
    setIndex(next);
  }

  useEffect(() => {
    if (slides.length < 2) return;
    const id = setInterval(() => {
      if (paused.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const next = (indexRef.current + 1) % slides.length;
      setLeaving(indexRef.current);
      indexRef.current = next;
      setIndex(next);
    }, 4200);
    return () => clearInterval(id);
  }, [slides.length]);

  return (
    <div
      className="relative h-full w-full overflow-hidden bg-hero"
      onMouseEnter={() => {
        paused.current = true;
      }}
      onMouseLeave={() => {
        paused.current = false;
      }}
    >
      {slides.map((slide, item) => {
        const active = item === index;
        const exit = item === leaving;
        if (!active && !exit) return null;
        return (
          <Link
            key={`${slide.href}-${slide.src}`}
            href={slide.href}
            className={`absolute inset-0 block ${exit ? "hero-out pointer-events-none" : ""} ${active && leaving !== null ? "hero-in" : ""}`}
            style={{ zIndex: active ? 1 : 0 }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={slide.src} alt={slide.alt} className="h-full w-full object-cover" />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 to-transparent px-4 pb-4 pt-16 text-[0.68rem] uppercase tracking-[0.18em] text-hero-fg">
              {slide.label}
            </span>
          </Link>
        );
      })}
      {slides.length > 1 ? (
        <div className="absolute right-3 top-3 z-10 flex gap-1.5 bg-black/45 px-2 py-1.5">
          {slides.map((slide, item) => (
            <button
              key={`${slide.href}-${slide.src}`}
              type="button"
              aria-label={slide.label}
              aria-current={item === index ? "true" : undefined}
              className={`h-1.5 w-1.5 rounded-full ${item === index ? "bg-gold" : "bg-white/55"}`}
              onClick={() => go(item)}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
