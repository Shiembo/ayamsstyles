import { getStore } from "@/lib/content";

export default async function EnquiriesPage() {
  const store = await getStore();
  const enquiries = [...store.enquiries].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  return (
    <div>
      <h1 className="type-page">Enquiries</h1>
      {enquiries.length ? (
        <ul className="mt-8 grid gap-6">
          {enquiries.map((enquiry) => (
            <li key={enquiry.id} className="border-t border-line pt-4">
              <p className="type-heading">{enquiry.name}</p>
              <p className="text-sm text-muted">
                {enquiry.email} · {enquiry.city || "City not given"} · {enquiry.weddingDate || "Date not given"}
              </p>
              <p className="mt-2 text-sm">{enquiry.need}</p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-7">{enquiry.message}</p>
              <p className="mt-2 text-[0.68rem] uppercase tracking-[0.14em] text-muted">
                {enquiry.emailStatus}
                {enquiry.emailError ? ` · ${enquiry.emailError}` : ""}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-8 text-sm text-muted">No enquiries yet.</p>
      )}
    </div>
  );
}
