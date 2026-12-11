import Link from "next/link";
import { getStore } from "@/lib/content";
import { bySort, type Category } from "@/lib/types";

const categoryLabels: Record<Category, string> = {
  civil: "Civil wedding",
  white: "White wedding",
  traditional: "Traditional wedding",
  reception: "Reception",
  couple: "The couple",
  editorial: "Editorial",
  weekend: "Weekend",
};

export default async function LooksPage() {
  const store = await getStore();
  const looks = bySort(store.looks);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="type-page">Looks</h1>
          <p className="mt-2 max-w-xl text-sm leading-7 text-muted">A look is one outfit, such as the white wedding or the traditional dress. It lives inside a couple folder.</p>
        </div>
        <Link href="/admin/looks/new" className="btn">
          New look
        </Link>
      </div>
      {looks.length ? (
        <ul className="mt-10">
          {looks.map((look) => (
            <li key={look.id} className="flex flex-col gap-3 border-t border-line py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <Link href={`/admin/looks/${look.id}`} className="type-heading">
                  {look.title.en || look.title.fr || "Untitled"}
                </Link>
                <p className="text-sm text-muted">
                  {look.published ? "Published" : "Hidden"} · {store.couples.find((couple) => couple.id === look.coupleId)?.names.en || "No folder"} · {categoryLabels[look.category]} · {look.images.length} photos
                </p>
              </div>
              <Link href={`/admin/looks/${look.id}`} className="btn-line w-fit">
                Edit
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-10 text-sm text-muted">No looks yet.</p>
      )}
    </div>
  );
}
