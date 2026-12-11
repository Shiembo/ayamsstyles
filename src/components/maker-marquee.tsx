"use client";

import { useRef } from "react";

type Person = { name: string; url: string };

const LOOP_SECONDS = 95;

export function MakerMarquee({ label, people }: { label: string; people: Person[] }) {
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const offset = useRef(0);
  const dragged = useRef(false);
  const pointer = useRef({ active: false, x: 0 });
  const idle = useRef<number | null>(null);

  function halfWidth() {
    return (track.current?.scrollWidth || 0) / 2;
  }

  function readOffset() {
    const el = track.current;
    const half = halfWidth();
    if (!el || half <= 0) return offset.current;
    const matrix = new DOMMatrix(getComputedStyle(el).transform);
    return ((-matrix.m41 % half) + half) % half;
  }

  function hold() {
    const el = track.current;
    if (!el || el.classList.contains("maker-held")) return;
    const x = readOffset();
    offset.current = x;
    el.classList.add("maker-held");
    el.style.transform = `translate3d(${-x}px,0,0)`;
  }

  function slide(next: number) {
    const el = track.current;
    const half = halfWidth();
    if (!el || half <= 0) return;
    const wrapped = ((next % half) + half) % half;
    offset.current = wrapped;
    el.style.transform = `translate3d(${-wrapped}px,0,0)`;
  }

  function resume() {
    if (idle.current) window.clearTimeout(idle.current);
    idle.current = window.setTimeout(() => {
      const el = track.current;
      const half = halfWidth();
      if (!el || half <= 0) return;
      const progress = offset.current / half;
      el.style.transform = "";
      el.style.animationDelay = `${-progress * LOOP_SECONDS}s`;
      el.classList.remove("maker-held");
    }, 900);
  }

  if (!people.length) return null;
  const row = [...people, ...people];

  return (
    <section className="border-b border-line" aria-label={label}>
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 overflow-hidden px-5 py-3 md:flex-row md:items-center md:gap-8 md:px-8 md:py-4">
        <p className="shrink-0 text-[0.68rem] uppercase tracking-[0.22em] text-muted">{label}</p>
        <div
          ref={viewport}
          className="w-full min-w-0 overflow-hidden md:flex-1"
          style={{
            maskImage: "linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent)",
            WebkitMaskImage: "linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent)",
            touchAction: "pan-y",
          }}
          onPointerDown={(event) => {
            if (event.pointerType === "mouse" && event.button !== 0) return;
            pointer.current = { active: true, x: event.clientX };
            dragged.current = false;
          }}
          onPointerMove={(event) => {
            if (!pointer.current.active) return;
            const dx = event.clientX - pointer.current.x;
            if (!dragged.current && Math.abs(dx) < 8) return;
            if (!dragged.current) {
              dragged.current = true;
              hold();
              event.currentTarget.setPointerCapture(event.pointerId);
            }
            slide(offset.current - dx);
            pointer.current.x = event.clientX;
          }}
          onPointerUp={() => {
            pointer.current.active = false;
            if (dragged.current) resume();
          }}
          onPointerCancel={() => {
            pointer.current.active = false;
            if (dragged.current) resume();
          }}
          onWheel={(event) => {
            event.preventDefault();
            const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
            if (!track.current?.classList.contains("maker-held")) hold();
            slide(offset.current + delta);
            resume();
          }}
          onClickCapture={(event) => {
            if (!dragged.current) return;
            event.preventDefault();
            event.stopPropagation();
            dragged.current = false;
          }}
        >
          <ul ref={track} className="maker-track flex w-max items-center py-1">
            {row.map((person, index) => (
              <li key={`${person.name}-${index}`} className="flex items-center">
                {person.url ? (
                  <a href={person.url} target="_blank" rel="noreferrer" className="whitespace-nowrap px-4 font-serif text-[1.05rem] leading-none tracking-wide text-fg hover:text-accent md:px-5 md:text-[1.15rem]">
                    {person.name}
                  </a>
                ) : (
                  <span className="whitespace-nowrap px-4 font-serif text-[1.05rem] leading-none tracking-wide md:px-5 md:text-[1.15rem]">{person.name}</span>
                )}
                <span className="h-1 w-1 shrink-0 rounded-full bg-gold" aria-hidden />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
