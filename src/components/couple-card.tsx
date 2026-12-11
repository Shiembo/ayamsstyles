import { Link } from "@/i18n/navigation";
import { coupleName, folderCover, folderLine } from "@/lib/portfolio";
import type { Category, Couple, Locale, Look } from "@/lib/types";
import { text } from "@/lib/types";

export function CoupleCard({
  couple,
  weddings,
  locale,
  label,
  large = false,
}: {
  couple: Couple;
  weddings: Look[];
  locale: Locale;
  label: (category: Category) => string;
  large?: boolean;
}) {
  const cover = folderCover(weddings);
  const line = folderLine(weddings, label);
  const name = coupleName(couple, locale);
  return (
    <Link href={`/portfolio/${couple.slug}`} className="group block">
      <div className="overflow-hidden bg-surface">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cover.path}
            alt={text(cover.alt, locale) || name}
            className={`w-full object-cover transition duration-700 ease-out group-hover:scale-[1.03] ${large ? "aspect-[16/10]" : "aspect-[4/5]"}`}
          />
        ) : (
          <div className={`flex items-end bg-surface p-6 ${large ? "aspect-[16/10]" : "aspect-[4/5]"}`}>
            <span className="type-heading">{name}</span>
          </div>
        )}
      </div>
      <h2 className="type-heading mt-4">{name}</h2>
      {line.kinds ? <p className="mt-2 text-[0.68rem] uppercase tracking-[0.16em] text-muted">{line.kinds}</p> : null}
      {line.place ? <p className="mt-1 text-sm text-muted">{line.place}</p> : null}
    </Link>
  );
}
