import { NewLookForm } from "@/components/admin/new-look-form";
import { getStore } from "@/lib/content";
import { bySort } from "@/lib/types";

export default async function NewLookPage() {
  const store = await getStore();
  return (
    <div>
      <h1 className="mb-8 type-page">New look</h1>
      <NewLookForm folders={bySort(store.couples)} />
    </div>
  );
}
