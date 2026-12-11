import { ProcessForm } from "@/components/admin/studio-forms";
import { getStore } from "@/lib/content";
import { bySort } from "@/lib/types";

export default async function ProcessAdminPage() {
  const store = await getStore();
  return (
    <div>
      <h1 className="mb-6 type-page">Process</h1>
      <ProcessForm initial={bySort(store.process)} />
    </div>
  );
}
