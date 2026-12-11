import { StoryForm } from "@/components/admin/studio-forms";
import { getStore } from "@/lib/content";

export default async function StoryAdminPage() {
  const store = await getStore();
  return (
    <div>
      <h1 className="mb-6 type-page">Story</h1>
      <StoryForm initial={store.story} />
    </div>
  );
}
