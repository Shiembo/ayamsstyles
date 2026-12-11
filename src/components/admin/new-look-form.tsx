"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Notice, type NoticeState } from "@/components/notice";
import { fillFrench } from "@/lib/fill-french";
import { categories, type Category, type Couple } from "@/lib/types";

const categoryLabels: Record<Category, string> = {
  civil: "Civil wedding",
  white: "White wedding",
  traditional: "Traditional wedding",
  reception: "Reception",
  couple: "The couple",
  editorial: "Editorial",
  weekend: "Weekend",
};

export function NewLookForm({ folders }: { folders: Couple[] }) {
  const router = useRouter();
  const [notice, setNotice] = useState<NoticeState | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setNotice(null);
    const form = new FormData(event.currentTarget);
    const filled = await fillFrench({
      title: { en: String(form.get("titleEn") ?? ""), fr: "" },
      story: { en: "", fr: "" },
    });
    const response = await fetch("/api/admin/looks", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: filled.value.title,
        story: filled.value.story,
        category: String(form.get("category") ?? "civil") as Category,
        coupleId: String(form.get("coupleId") ?? ""),
        city: "",
        year: null,
        featured: false,
        published: false,
        sort: 0,
        credits: [],
      }),
    });
    const body = (await response.json().catch(() => null)) as { id?: string; error?: string } | null;
    setPending(false);
    if (!response.ok || !body?.id) {
      setNotice({ tone: "error", text: body?.error || "Could not create the look." });
      return;
    }
    router.push(`/admin/looks/${body.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="grid max-w-xl gap-4">
      <Notice notice={notice} onClose={() => setNotice(null)} />
      <label className="grid gap-2 text-[0.68rem] uppercase tracking-[0.16em] text-muted">
        Title
        <input name="titleEn" required className="field" />
      </label>
      <label className="grid gap-2 text-[0.68rem] uppercase tracking-[0.16em] text-muted">
        Portfolio folder
        <select name="coupleId" className="field" defaultValue="">
          <option value="">None</option>
          {folders.map((folder) => (
            <option key={folder.id} value={folder.id}>
              {folder.names.en || folder.names.fr}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-2 text-[0.68rem] uppercase tracking-[0.16em] text-muted">
        Wedding
        <select name="category" className="field">
          {categories.map((category) => (
            <option key={category} value={category}>
              {categoryLabels[category]}
            </option>
          ))}
        </select>
      </label>
      <button type="submit" disabled={pending} className="btn w-fit">
        {pending ? "Creating" : "Create look"}
      </button>
    </form>
  );
}
