import { ServicesForm } from "@/components/admin/studio-forms";
import { getStore } from "@/lib/content";
import { bySort } from "@/lib/types";

export default async function ServicesAdminPage() {
  const store = await getStore();
  return (
    <div>
      <h1 className="mb-6 type-page">Services</h1>
      <ServicesForm initial={bySort(store.services)} />
    </div>
  );
}
