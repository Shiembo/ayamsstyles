import { QuotesForm } from "@/components/admin/studio-forms";
import { getStore } from "@/lib/content";
import { bySort } from "@/lib/types";

export default async function QuotesAdminPage() {
  const store = await getStore();
  return (
    <div>
      <h1 className="mb-6 type-page">Words</h1>
      <QuotesForm initial={bySort(store.quotes)} />
    </div>
  );
}
