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
    const wrapped = ((next % half) + half) % half;
    offset.current = wrapped;
    el.style.transform = `translate3d(${-wrapped}px,0,0)`;
  }

  function pause() {
    paused.current = true;
    if (idle.current) window.clearTimeout(idle.current);
  }

  function resume() {
    if (idle.current) window.clearTimeout(idle.current);
    idle.current = window.setTimeout(() => {
      paused.current = false;
    }, 700);
  }

  useEffect(() => {
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(34, now - last);
      last = now;
      if (!paused.current) place(offset.current + dt * 0.028);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      if (idle.current) window.clearTimeout(idle.current);
    };
  }, [people.length]);

  if (!people.length) return null;
  const row = [...people, ...people];

  return (
    <section className="border-b border-line" aria-label={label}>
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 overflow-hidden px-5 py-3 md:flex-row md:items-center md:gap-8 md:px-8 md:py-4">
        <p className="shrink-0 text-[0.68rem] uppercase tracking-[0.22em] text-muted">{label}</p>
        <div
          ref={viewport}
          className="relative w-full min-w-0 overflow-hidden md:flex-1"
          style={{
            maskImage: "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)",
            WebkitMaskImage: "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)",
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
              pause();
              event.currentTarget.setPointerCapture(event.pointerId);
            }
            place(offset.current - dx);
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
            pause();
            place(offset.current + delta);
            resume();
          }}
          onClickCapture={(event) => {
            if (!dragged.current) return;
            event.preventDefault();
            event.stopPropagation();
            dragged.current = false;
          }}
        >
          <ul ref={track} className="flex w-max items-center py-1">
            {row.map((person, index) => (
              <li key={`${person.name}-${index}`} className="flex items-center">
                {person.url ? (
                  <a
                    href={person.url}
                    target="_blank"
                    rel="noreferrer"
                    className="whitespace-nowrap px-4 font-serif text-[1.05rem] leading-none tracking-wide text-fg hover:text-accent md:px-5 md:text-[1.15rem]"
                  >
                    {person.name}
                  </a>
                ) : (
                  <span className="whitespace-nowrap px-4 font-serif text-[1.05rem] leading-none tracking-wide md:px-5 md:text-[1.15rem]">
                    {person.name}
                  </span>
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
