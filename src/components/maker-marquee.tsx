"use client";

import { useEffect, useRef } from "react";

type Person = { name: string; url: string };

export function MakerMarquee({ label, people }: { label: string; people: Person[] }) {
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const offset = useRef(0);
  const paused = useRef(false);
  const dragged = useRef(false);
  const pointer = useRef({ active: false, x: 0 });
  const idle = useRef<number | null>(null);

  function place(next: number) {
    const el = track.current;
    if (!el) return;
    const half = el.scrollWidth / 2;
    if (half <= 0) return;
    next = ((next % half) + half) % half;
    offset.current = next;
    el.style.transform = `translate3d(${-next}px,0,0)`;
  }

  function hold() {
    paused.current = true;
    if (idle.current) window.clearTimeout(idle.current);
  }

  function release() {
    if (idle.current) window.clearTimeout(idle.current);
    idle.current = window.setTimeout(() => {
      paused.current = false;
    }, 900);
  }

  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const tick = () => {
      if (!paused.current && !reduce && !pointer.current.active) place(offset.current + 0.55);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      place(offset.current + delta);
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
          ref={viewport}
          className="min-w-0 flex-1 cursor-grab overflow-hidden active:cursor-grabbing"
          style={{ maskImage: "linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent)", touchAction: "pan-y" }}
          onPointerDown={(event) => {
            if (event.pointerType === "mouse" && event.button !== 0) return;
            pointer.current = { active: true, x: event.clientX };
            dragged.current = false;
            hold();
          }}
          onPointerMove={(event) => {
            if (!pointer.current.active) return;
            const dx = event.clientX - pointer.current.x;
            if (!dragged.current && Math.abs(dx) < 8) return;
            if (!dragged.current) {
              dragged.current = true;
              event.currentTarget.setPointerCapture(event.pointerId);
            }
            place(offset.current - dx);
            pointer.current.x = event.clientX;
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
          <ul ref={track} className="flex w-max items-center">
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
