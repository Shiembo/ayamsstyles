import { CollaboratorsForm } from "@/components/admin/studio-forms";
import { getStore } from "@/lib/content";
import { bySort } from "@/lib/types";

export default async function CollaboratorsAdminPage() {
  const store = await getStore();
  return (
    <div>
      <h1 className="mb-3 type-page">Houses</h1>
      <p className="mb-6 max-w-xl text-sm text-muted">
        Names stay off the public site until you publish the page in Settings.
      </p>
      <CollaboratorsForm initial={bySort(store.collaborators)} />
    </div>
  );
}
