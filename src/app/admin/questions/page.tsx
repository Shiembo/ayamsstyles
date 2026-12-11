import { QuestionsForm } from "@/components/admin/studio-forms";
import { getStore } from "@/lib/content";
import { bySort } from "@/lib/types";

export default async function QuestionsAdminPage() {
  const store = await getStore();
  return (
    <div>
      <h1 className="mb-6 type-page">Questions</h1>
      <QuestionsForm initial={bySort(store.questions)} />
    </div>
  );
}
