"use client";

import { createContext, useContext, useState } from "react";
import type { Localized } from "@/lib/types";

const FrenchContext = createContext(false);

export function FrenchFields({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <FrenchContext.Provider value={open}>
      <button type="button" className="btn-line mb-4" onClick={() => setOpen((value) => !value)}>
        {open ? "Hide French" : "French"}
      </button>
      {children}
    </FrenchContext.Provider>
  );
}

export function PairField({
  label,
  value,
  onChange,
  rows,
}: {
  label: string;
  value: Localized;
  onChange: (next: Localized) => void;
  rows?: number;
}) {
  const french = useContext(FrenchContext);

  return (
    <div className="grid gap-2">
      <span className="text-[0.68rem] uppercase tracking-[0.16em] text-muted">{label}</span>
      {rows ? (
        <textarea className="field" rows={rows} value={value.en} onChange={(event) => onChange({ ...value, en: event.target.value })} />
      ) : (
        <input className="field" value={value.en} onChange={(event) => onChange({ ...value, en: event.target.value })} />
      )}
      {french ? (
        rows ? (
          <textarea className="field" rows={rows} value={value.fr} aria-label={`${label} in French`} onChange={(event) => onChange({ ...value, fr: event.target.value })} />
        ) : (
          <input className="field" value={value.fr} aria-label={`${label} in French`} onChange={(event) => onChange({ ...value, fr: event.target.value })} />
        )
      ) : null}
    </div>
  );
}
