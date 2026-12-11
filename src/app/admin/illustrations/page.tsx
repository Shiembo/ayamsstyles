import { IllustrationsForm } from "@/components/admin/studio-forms";
import { getStore } from "@/lib/content";
import { bySort } from "@/lib/types";

export default async function IllustrationsAdminPage() {
  const store = await getStore();
  const section = {
    ...store.illustrations,
    images: bySort(store.illustrations.images),
  };
  return (
    <div>
      <h1 className="mb-3 type-page">Illustrations</h1>
      <p className="mb-6 max-w-xl text-sm leading-7 text-muted">
        These words sit under the four couples on the home page. Add her drawings here and they also appear on the illustrations page.
      </p>
      <IllustrationsForm initial={section} />
    </div>
  );
}
