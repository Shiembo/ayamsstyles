import { notFound } from "next/navigation";
import { LookEditor } from "@/components/admin/look-editor";
import { getStore } from "@/lib/content";

export default async function EditLookPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const store = await getStore();
  const look = store.looks.find((item) => item.id === id);
  if (!look) notFound();
  return (
    <div>
      <h1 className="mb-8 type-page">{look.title.en || "Look"}</h1>
      <LookEditor
        key={look.images.map((image) => image.id).join("-")}
        look={look}
        folders={store.couples.map((couple) => ({ id: couple.id, name: couple.names.en || couple.names.fr || "Untitled folder" }))}
      />
    </div>
  );
}
