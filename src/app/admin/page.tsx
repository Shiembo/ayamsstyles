import Link from "next/link";
import { contentWarning, getStore, storageMode } from "@/lib/content";
import { listVisits } from "@/lib/visits";

export default async function AdminHome() {
  const store = await getStore();
  const mode = storageMode();
  const warning = contentWarning();
  const published = store.looks.filter((look) => look.published).length;
  const visits = await listVisits();

  return (
    <div className="max-w-3xl">
      <h1 className="type-page">Overview</h1>
      <p className="mt-4 text-sm leading-7 text-muted">{mode === "supabase" ? "Saved online." : "Saved on this computer."}</p>
      {warning ? <p className="panel mt-4 text-sm">{warning}</p> : null}
      {!process.env.RESEND_API_KEY ? <p className="panel mt-4 text-sm">Mail is not connected yet. Enquiries are still saved.</p> : null}
      <dl className="mt-10 grid gap-6 sm:grid-cols-3">
        <div className="border-t border-line pt-4">
          <dt className="text-[0.68rem] uppercase tracking-[0.16em] text-muted">Looks</dt>
          <dd className="mt-2 type-statement">{published}</dd>
        </div>
        <div className="border-t border-line pt-4">
          <dt className="text-[0.68rem] uppercase tracking-[0.16em] text-muted">Enquiries</dt>
          <dd className="mt-2 type-statement">{store.enquiries.length}</dd>
        </div>
        <div className="border-t border-line pt-4">
          <dt className="text-[0.68rem] uppercase tracking-[0.16em] text-muted">Inbox</dt>
          <dd className="mt-2 text-sm">{store.settings.enquiryEmail}</dd>
        </div>
      </dl>
      <h2 className="mt-12 text-[0.68rem] uppercase tracking-[0.16em] text-muted">Pages people open</h2>
      {visits.length ? (
        <ul className="mt-4">
          {visits.slice(0, 8).map((page) => (
            <li key={page.path} className="flex items-baseline justify-between gap-4 border-t border-line py-3 text-sm">
              <span className="min-w-0 truncate">{page.path}</span>
              <span className="shrink-0 text-muted">
                {page.views} {page.views === 1 ? "visit" : "visits"}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-muted">No visits yet. They appear after someone accepts cookies.</p>
      )}
      <Link href="/admin/looks/new" className="btn mt-10">
        Add a look
      </Link>
    </div>
  );
}
