import { Link } from "@/i18n/navigation";
import type { Locale, Look } from "@/lib/types";
import { text } from "@/lib/types";

export function coverOf(look: Look) {
  return [...look.images].sort((a, b) => a.sort - b.sort).find((image) => image.kind === "finished") ?? look.images[0];
}

export function LookCard({
  look,
  locale,
  category,
  large = false,
}: {
  look: Look;
  locale: Locale;
  category: string;
  large?: boolean;
}) {
  const cover = coverOf(look);
  return (
    <Link href={`/work/${look.slug}`} className="group block">
      <div className="overflow-hidden bg-surface">
        {cover ? (
          // Uploaded studio files and Supabase URLs share one frame.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cover.path}
            alt={text(cover.alt, locale) || text(look.title, locale)}
            className={`w-full object-cover transition duration-700 ease-out group-hover:scale-[1.03] ${large ? "aspect-[16/10]" : "aspect-[4/5]"}`}
          />
        ) : (
          <div className={`flex items-end bg-surface p-6 ${large ? "aspect-[16/10]" : "aspect-[4/5]"}`}>
            <span className="type-heading">{text(look.title, locale)}</span>
          </div>
        )}
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <h2 className="type-heading">{text(look.title, locale)}</h2>
        <p className="text-[0.68rem] uppercase tracking-[0.16em] text-muted">{category}</p>
      </div>
      {look.city || look.year ? (
        <p className="mt-1 text-sm text-muted">
          {[look.city, look.year].filter(Boolean).join(" · ")}
        </p>
      ) : null}
    </Link>
  );
}
