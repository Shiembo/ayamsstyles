import { PoliciesForm } from "@/components/admin/studio-forms";
import { getStore } from "@/lib/content";
import { bySort } from "@/lib/types";

export default async function PoliciesAdminPage() {
  const store = await getStore();
  return (
    <div>
      <h1 className="mb-6 type-page">Policies</h1>
      <PoliciesForm initial={bySort(store.policies)} draft={store.story.policiesDraft} />
    </div>
  );
}
