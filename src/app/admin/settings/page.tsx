import { SettingsForm } from "@/components/admin/studio-forms";
import { getStore } from "@/lib/content";

export default async function SettingsPage() {
  const store = await getStore();
  return (
    <div>
      <h1 className="mb-6 type-page">Settings</h1>
      <SettingsForm initial={store.settings} />
    </div>
  );
}
