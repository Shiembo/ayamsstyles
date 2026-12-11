"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FrenchFields, PairField } from "@/components/admin/pair-field";
import { Notice, type NoticeState } from "@/components/notice";
import { fillFrench, savedMessage } from "@/lib/fill-french";
import { categories, type Category, type Credit, type Look, type LookImage } from "@/lib/types";

const categoryLabels: Record<Category, string> = {
  civil: "Civil wedding",
  white: "White wedding",
  traditional: "Traditional wedding",
  reception: "Reception",
  couple: "The couple",
  editorial: "Editorial",
  weekend: "Weekend",
};

function newCredit(): Credit {
  return { id: crypto.randomUUID(), role: { en: "", fr: "" }, name: "", url: "", sort: 0 };
}

type QueuedPhoto = { id: string; file: File; url: string };

export function LookEditor({ look, folders }: { look: Look; folders: { id: string; name: string }[] }) {
  const router = useRouter();
  const [title, setTitle] = useState(look.title);
  const [coupleId, setCoupleId] = useState(look.coupleId);
  const [story, setStory] = useState(look.story);
  const [category, setCategory] = useState<Category>(look.category);
  const [city, setCity] = useState(look.city);
  const [year, setYear] = useState(look.year ? String(look.year) : "");
  const [featured, setFeatured] = useState(look.featured);
  const [published, setPublished] = useState(look.published);
  const [credits, setCredits] = useState<Credit[]>(look.credits);
  const [images, setImages] = useState<LookImage[]>([...look.images].sort((a, b) => a.sort - b.sort));
  const [kind, setKind] = useState<"finished" | "sketch">("finished");
  const [queue, setQueue] = useState<QueuedPhoto[]>([]);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<NoticeState | null>(null);
  const [dragFrom, setDragFrom] = useState<number | null>(null);

  function stage(list: FileList | null) {
    if (!list?.length) return;
    const next = [...list].map((file) => ({ id: crypto.randomUUID(), file, url: URL.createObjectURL(file) }));
    setQueue((current) => [...current, ...next]);
  }

  function dropQueued(id: string) {
    setQueue((current) => {
      const item = current.find((photo) => photo.id === id);
      if (item) URL.revokeObjectURL(item.url);
      return current.filter((photo) => photo.id !== id);
    });
  }

  async function save() {
    setNotice(null);
    const filled = await fillFrench({ title, story, credits, images });
    const next = filled.value;
    const response = await fetch(`/api/admin/looks/${look.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: next.title,
        story: next.story,
        category,
        coupleId,
        city,
        year: year ? Number(year) : null,
        featured,
        published,
        sort: look.sort,
        credits: next.credits,
      }),
    });
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    if (!response.ok) {
      setNotice({ tone: "error", text: body?.error || "Could not save." });
      return;
    }
    setTitle(next.title);
    setStory(next.story);
    setCredits(next.credits);
    setImages(next.images);
    await Promise.all(
      next.images.map((image) =>
        fetch(`/api/admin/looks/${look.id}/images/${image.id}`, {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(image),
        }),
      ),
    );
    setNotice({ tone: "success", text: savedMessage(filled.count, filled.failed) });
    router.refresh();
  }

  async function removeLook() {
    if (!window.confirm("Remove this look?")) return;
    const response = await fetch(`/api/admin/looks/${look.id}`, { method: "DELETE" });
    if (!response.ok) {
      setNotice({ tone: "error", text: "This look could not be deleted." });
      return;
    }
    router.push("/admin/looks");
    router.refresh();
  }

  async function uploadQueue() {
    if (!queue.length || uploading) return;
    setUploading(true);
    setNotice(null);
    const form = new FormData();
    form.set("kind", kind);
    for (const photo of queue) form.append("files", photo.file);
    const response = await fetch(`/api/admin/looks/${look.id}/images`, { method: "POST", body: form });
    const body = (await response.json().catch(() => null)) as { images?: LookImage[]; error?: string } | null;
    setUploading(false);
    if (!response.ok || !body?.images) {
      setNotice({ tone: "error", text: body?.error || "The photos could not be added." });
      return;
    }
    setImages((current) => [...current, ...body.images!]);
    queue.forEach((photo) => URL.revokeObjectURL(photo.url));
    setQueue([]);
    setNotice({ tone: "success", text: body.images.length === 1 ? "1 photo added." : `${body.images.length} photos added.` });
  }

  async function patchImage(image: LookImage) {
    setImages((current) => current.map((item) => (item.id === image.id ? image : item)));
    const response = await fetch(`/api/admin/looks/${look.id}/images/${image.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(image),
    });
    if (!response.ok) setNotice({ tone: "error", text: "That photo could not be updated." });
  }

  async function removeImage(imageId: string) {
    const response = await fetch(`/api/admin/looks/${look.id}/images/${imageId}`, { method: "DELETE" });
    if (!response.ok) {
      setNotice({ tone: "error", text: "That photo could not be removed." });
      return;
    }
    setImages((current) => current.filter((item) => item.id !== imageId));
    setNotice({ tone: "success", text: "Photo removed." });
  }

  async function persistOrder(next: LookImage[]) {
    const ordered = next.map((image, index) => ({ ...image, sort: index }));
    setImages(ordered);
    const response = await fetch(`/api/admin/looks/${look.id}/images`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ids: ordered.map((image) => image.id) }),
    });
    if (!response.ok) setNotice({ tone: "error", text: "The photo order could not be saved." });
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    void persistOrder(next);
  }

  return (
    <div className="grid max-w-4xl gap-8">
      <Notice notice={notice} onClose={() => setNotice(null)} />
      <FrenchFields>
      <div className="grid gap-4 md:grid-cols-2">
        <PairField label="Title" value={title} onChange={setTitle} />
        <div className="md:col-span-2">
          <PairField label="Story" rows={5} value={story} onChange={setStory} />
        </div>
        <label className="grid gap-2 text-[0.68rem] uppercase tracking-[0.16em] text-muted">
          Portfolio folder
          <select className="field" value={coupleId} onChange={(event) => setCoupleId(event.target.value)}>
            <option value="">None</option>
            {folders.map((folder) => (
              <option key={folder.id} value={folder.id}>
                {folder.name}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-2 text-[0.68rem] uppercase tracking-[0.16em] text-muted">
          Wedding
          <select className="field" value={category} onChange={(event) => setCategory(event.target.value as Category)}>
            {categories.map((item) => (
              <option key={item} value={item}>
                {categoryLabels[item]}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-2 text-[0.68rem] uppercase tracking-[0.16em] text-muted">
          City
          <input className="field" value={city} onChange={(event) => setCity(event.target.value)} />
        </label>
        <label className="grid gap-2 text-[0.68rem] uppercase tracking-[0.16em] text-muted">
          Year
          <input className="field" value={year} onChange={(event) => setYear(event.target.value)} inputMode="numeric" />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={featured} onChange={(event) => setFeatured(event.target.checked)} />
          Show on the home page
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={published} onChange={(event) => setPublished(event.target.checked)} />
          Publish
        </label>
      </div>

      <section>
        <h2 className="type-heading">Credits</h2>
        <div className="mt-4 grid gap-4">
          {credits.map((credit, index) => (
            <div key={credit.id} className="panel">
              <PairField
                label="Role"
                value={credit.role}
                onChange={(role) => setCredits(credits.map((item, i) => (i === index ? { ...item, role } : item)))}
              />
              <div className="grid gap-3 md:grid-cols-2">
                <label className="grid gap-2 text-[0.68rem] uppercase tracking-[0.16em] text-muted">
                  Name
                  <input className="field" value={credit.name} onChange={(event) => setCredits(credits.map((item, i) => (i === index ? { ...item, name: event.target.value } : item)))} />
                </label>
                <label className="grid gap-2 text-[0.68rem] uppercase tracking-[0.16em] text-muted">
                  Link
                  <input className="field" value={credit.url} onChange={(event) => setCredits(credits.map((item, i) => (i === index ? { ...item, url: event.target.value } : item)))} />
                </label>
              </div>
              <button type="button" className="btn-line w-fit" onClick={() => setCredits(credits.filter((_, i) => i !== index))}>
                Remove
              </button>
            </div>
          ))}
          <button type="button" className="btn-line w-fit" onClick={() => setCredits([...credits, newCredit()])}>
            Add a credit
          </button>
        </div>
      </section>

      <section>
        <h2 className="type-heading">Photos</h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-muted">Choose several at once. Remove any you do not want, then upload.</p>
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <label className="grid min-w-40 flex-1 gap-2 text-[0.68rem] uppercase tracking-[0.16em] text-muted sm:flex-none">
            Type
            <select className="field" value={kind} onChange={(event) => setKind(event.target.value as "sketch" | "finished")}>
              <option value="finished">Finished</option>
              <option value="sketch">Sketch</option>
            </select>
          </label>
          <label className="btn-line cursor-pointer">
            Choose photos
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              multiple
              className="sr-only"
              onChange={(event) => {
                stage(event.target.files);
                event.target.value = "";
              }}
            />
          </label>
        </div>
        {queue.length ? (
          <div className="mt-4">
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {queue.map((photo) => (
                <li key={photo.id} className="panel">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo.url} alt="" className="h-28 w-full object-cover" />
                  <button type="button" className="btn-line" onClick={() => dropQueued(photo.id)}>
                    Remove
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" className="btn mt-4" disabled={uploading} onClick={uploadQueue}>
              {uploading ? "Uploading" : `Upload ${queue.length} ${queue.length === 1 ? "photo" : "photos"}`}
            </button>
          </div>
        ) : null}
        <ul className="mt-6 grid gap-4">
          {images.map((image, index) => (
            <li
              key={image.id}
              draggable
              onDragStart={() => setDragFrom(index)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => {
                if (dragFrom === null || dragFrom === index) return;
                const next = [...images];
                const [item] = next.splice(dragFrom, 1);
                next.splice(index, 0, item);
                setDragFrom(null);
                void persistOrder(next);
              }}
              className="panel md:grid-cols-[140px_1fr]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.path} alt="" className="h-32 w-full object-cover" />
              <div className="grid gap-3">
                <label className="grid gap-2 text-[0.68rem] uppercase tracking-[0.16em] text-muted">
                  Kind
                  <select className="field" value={image.kind} onChange={(event) => patchImage({ ...image, kind: event.target.value as LookImage["kind"] })}>
                    <option value="finished">Finished</option>
                    <option value="sketch">Sketch</option>
                  </select>
                </label>
                <PairField label="Alt text" value={image.alt} onChange={(alt) => patchImage({ ...image, alt })} />
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="btn-line" onClick={() => move(index, -1)}>
                    Up
                  </button>
                  <button type="button" className="btn-line" onClick={() => move(index, 1)}>
                    Down
                  </button>
                  <button type="button" className="btn-line" onClick={() => removeImage(image.id)}>
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={save} className="btn">
          Save look
        </button>
        <button type="button" onClick={removeLook} className="btn-line">
          Delete look
        </button>
      </div>
      </FrenchFields>
    </div>
  );
}
