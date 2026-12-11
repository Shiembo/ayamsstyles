"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type GalleryImage = { src: string; alt: string };

type Labels = { close: string; previous: string; next: string };

export function PhotoGallery({ images, labels }: { images: GalleryImage[]; labels: Labels }) {
  const [index, setIndex] = useState<number | null>(null);
  const startX = useRef<number | null>(null);

  const close = useCallback(() => setIndex(null), []);
  const step = useCallback(
    (direction: number) => {
      setIndex((current) => {
        if (current === null || images.length === 0) return current;
        return (current + direction + images.length) % images.length;
      });
    },
    [images.length],
  );

  useEffect(() => {
    if (index === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowLeft") step(-1);
      if (event.key === "ArrowRight") step(1);
    };
    window.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [index, close, step]);

  if (!images.length) return null;
  const open = index !== null ? images[index] : null;

  return (
    <>
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3">
        {images.map((image, imageIndex) => (
          <li key={`${image.src}-${imageIndex}`}>
            <button
              type="button"
              className="block w-full cursor-zoom-in"
              onClick={() => setIndex(imageIndex)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.src} alt={image.alt} className="aspect-[3/4] w-full object-cover object-top" />
            </button>
          </li>
        ))}
      </ul>

      {open && index !== null ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14090d]/95 p-4 text-[#f8f1e8]"
          role="dialog"
          aria-modal="true"
          aria-label={open.alt}
          onClick={close}
          onTouchStart={(event) => {
            startX.current = event.changedTouches[0]?.clientX ?? null;
          }}
          onTouchEnd={(event) => {
            if (startX.current === null) return;
            const endX = event.changedTouches[0]?.clientX ?? startX.current;
            const delta = endX - startX.current;
            startX.current = null;
            if (Math.abs(delta) < 40) return;
            step(delta < 0 ? 1 : -1);
          }}
        >
          <button
            type="button"
            className="absolute right-4 top-4 text-[0.68rem] uppercase tracking-[0.16em]"
            onClick={close}
          >
            {labels.close}
          </button>
          {images.length > 1 ? (
            <button
              type="button"
              className="absolute left-3 top-1/2 -translate-y-1/2 px-3 py-6 text-2xl"
              aria-label={labels.previous}
              onClick={(event) => {
                event.stopPropagation();
                step(-1);
              }}
            >
              ‹
            </button>
          ) : null}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={open.src}
            alt={open.alt}
            className="max-h-[85vh] max-w-[min(92vw,1100px)] object-contain"
            onClick={(event) => event.stopPropagation()}
          />
          {images.length > 1 ? (
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 px-3 py-6 text-2xl"
              aria-label={labels.next}
              onClick={(event) => {
                event.stopPropagation();
                step(1);
              }}
            >
              ›
            </button>
          ) : null}
          <p className="absolute bottom-4 left-0 right-0 text-center text-[0.68rem] tracking-[0.16em]">
            {index + 1} / {images.length}
          </p>
        </div>
      ) : null}
    </>
  );
}
