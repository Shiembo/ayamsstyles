"use client";

import { useEffect, useRef } from "react";

type Person = { name: string; url: string };

export function MakerMarquee({ label, people }: { label: string; people: Person[] }) {
  const scroller = useRef<HTMLDivElement>(null);
  const paused = useRef(false);
  const dragged = useRef(false);
  const pointer = useRef({ active: false, x: 0 });
  const idle = useRef<number | null>(null);

  function wrap() {
    const el = scroller.current;
    if (!el) return;
    const half = el.scrollWidth / 2;
    if (half <= 0) return;
    if (el.scrollLeft >= half) el.scrollLeft -= half;
    else if (el.scrollLeft < 0) el.scrollLeft += half;
  }

  function hold() {
    paused.current = true;
    if (idle.current) window.clearTimeout(idle.current);
  }

  function release() {
    if (idle.current) window.clearTimeout(idle.current);
    idle.current = window.setTimeout(() => {
      paused.current = false;
    }, 1400);
  }

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const tick = () => {
      if (!paused.current && !reduce && !pointer.current.active) {
        el.scrollLeft += 0.55;
        wrap();
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
        hold();
        release();
        return;
      }
      event.preventDefault();
      el.scrollLeft += event.deltaY;
      wrap();
      hold();
      release();
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("wheel", onWheel);
      if (idle.current) window.clearTimeout(idle.current);
    };
  }, [people.length]);

  if (!people.length) return null;
  const row = [...people, ...people];

  return (
    <section className="border-b border-line" aria-label={label}>
      <div className="mx-auto flex max-w-6xl flex-col gap-1 px-5 py-3 md:flex-row md:items-center md:gap-8 md:px-8 md:py-4">
        <p className="shrink-0 text-[0.68rem] uppercase tracking-[0.22em] text-muted">{label}</p>
        <div
          ref={scroller}
          className="min-w-0 flex-1 cursor-grab overflow-x-auto active:cursor-grabbing [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ maskImage: "linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent)", touchAction: "pan-x pan-y" }}
          onPointerDown={(event) => {
            if (event.pointerType === "mouse" && event.button !== 0) return;
            pointer.current = { active: true, x: event.clientX };
            dragged.current = false;
            hold();
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            if (!pointer.current.active || !scroller.current) return;
            const dx = event.clientX - pointer.current.x;
            if (Math.abs(dx) > 5) dragged.current = true;
            scroller.current.scrollLeft -= dx;
            pointer.current.x = event.clientX;
            wrap();
          }}
          onPointerUp={() => {
            pointer.current.active = false;
            release();
          }}
          onPointerCancel={() => {
            pointer.current.active = false;
            release();
          }}
          onClickCapture={(event) => {
            if (!dragged.current) return;
            event.preventDefault();
            event.stopPropagation();
            dragged.current = false;
          }}
        >
          <ul className="flex w-max items-center">
            {row.map((person, index) => (
              <li key={`${person.name}-${index}`} className="flex items-center">
                {person.url ? (
                  <a href={person.url} target="_blank" rel="noreferrer" className="whitespace-nowrap px-4 font-serif text-[1.05rem] tracking-wide text-fg hover:text-accent md:px-5 md:text-[1.15rem]">
                    {person.name}
                  </a>
                ) : (
                  <span className="whitespace-nowrap px-4 font-serif text-[1.05rem] tracking-wide md:px-5 md:text-[1.15rem]">{person.name}</span>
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
