export function PageIntro({ title, lede }: { title: string; lede?: string }) {
  return (
    <header className="mx-auto max-w-6xl px-5 pb-8 pt-12 md:px-8 md:pt-16">
      <h1 className="type-page">{title}</h1>
      {lede ? <p className="mt-4 max-w-xl text-sm leading-7 text-muted">{lede}</p> : null}
    </header>
  );
}

export function Prose({ value }: { value: string }) {
  return (
    <div className="space-y-5">
      {value
        .split(/\n\n+/)
        .filter(Boolean)
        .map((part) => (
          <p key={part} className="text-sm leading-7">
            {part}
          </p>
        ))}
    </div>
  );
}
