import { CouplesForm } from "@/components/admin/studio-forms";
import { getStore } from "@/lib/content";
import { bySort } from "@/lib/types";

export default async function CouplesAdminPage() {
  const store = await getStore();
  return (
    <div>
      <h1 className="mb-2 type-page">Couples</h1>
      <p className="mb-6 max-w-xl text-sm leading-7 text-muted">A couple is the folder, such as Lehna and BK. The outfits go under Looks, and you choose this folder there.</p>
      <CouplesForm initial={bySort(store.couples)} />
    </div>
  );
}