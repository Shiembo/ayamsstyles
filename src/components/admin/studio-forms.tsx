"use client";

import { useState } from "react";
import { FrenchFields, PairField } from "@/components/admin/pair-field";
import { Notice, type NoticeState } from "@/components/notice";
import { fillFrench, savedMessage } from "@/lib/fill-french";
import type { Collaborator, Couple, Illustrations, PolicySection, ProcessStep, Question, Quote, Service, Settings, Story } from "@/lib/types";

async function saveContent(body: unknown) {
  const filled = await fillFrench(body);
  const response = await fetch("/api/admin/content", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(filled.value),
  });
  const payload = (await response.json().catch(() => null)) as { error?: string } | null;
  if (!response.ok) {
    return { notice: { tone: "error", text: payload?.error || "Could not save." } as NoticeState, value: filled.value };
  }
  return { notice: { tone: "success", text: savedMessage(filled.count, filled.failed) } as NoticeState, value: filled.value };
}

function Actions({ onAdd, onSave }: { onAdd?: () => void; onSave: () => void }) {
  return (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <button type="button" className="btn" onClick={onSave}>
        Save
      </button>
      {onAdd ? (
        <button type="button" className="btn-line" onClick={onAdd}>
          Add
        </button>
      ) : null}
    </div>
  );
}

function removeButton(onClick: () => void) {
  return (
    <button type="button" className="btn-line w-fit" onClick={onClick}>
      Remove
    </button>
  );
}

export function ServicesForm({ initial }: { initial: Service[] }) {
  const [items, setItems] = useState(initial);
  const [notice, setNotice] = useState<NoticeState | null>(null);
  return (
    <div>
      <Notice notice={notice} onClose={() => setNotice(null)} />
      <FrenchFields>
      {items.map((item, index) => (
        <div key={item.id} className="panel mt-4">
          <PairField label="Title" value={item.title} onChange={(title) => setItems(items.map((row, i) => (i === index ? { ...row, title } : row)))} />
          <PairField label="Description" rows={3} value={item.body} onChange={(body) => setItems(items.map((row, i) => (i === index ? { ...row, body } : row)))} />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={item.showPrice} onChange={(event) => setItems(items.map((row, i) => (i === index ? { ...row, showPrice: event.target.checked } : row)))} />
            Show a price
          </label>
          <PairField label="Price" value={item.price} onChange={(price) => setItems(items.map((row, i) => (i === index ? { ...row, price } : row)))} />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={item.published} onChange={(event) => setItems(items.map((row, i) => (i === index ? { ...row, published: event.target.checked } : row)))} />
            Published
          </label>
          {removeButton(() => setItems(items.filter((_, i) => i !== index)))}
        </div>
      ))}
      </FrenchFields>
      <Actions
        onAdd={() =>
          setItems([
            ...items,
            { id: crypto.randomUUID(), sort: items.length, published: true, showPrice: false, title: { en: "", fr: "" }, body: { en: "", fr: "" }, price: { en: "", fr: "" } },
          ])
        }
        onSave={async () => {
          const result = await saveContent({ kind: "services", items });
          setItems((result.value as { items: Service[] }).items);
          setNotice(result.notice);
        }}
      />
    </div>
  );
}

export function ProcessForm({ initial }: { initial: ProcessStep[] }) {
  const [items, setItems] = useState(initial);
  const [notice, setNotice] = useState<NoticeState | null>(null);
  return (
    <div>
      <Notice notice={notice} onClose={() => setNotice(null)} />
      <FrenchFields>
      {items.map((item, index) => (
        <div key={item.id} className="panel mt-4">
          <PairField label="Title" value={item.title} onChange={(title) => setItems(items.map((row, i) => (i === index ? { ...row, title } : row)))} />
          <PairField label="Description" rows={3} value={item.body} onChange={(body) => setItems(items.map((row, i) => (i === index ? { ...row, body } : row)))} />
          {removeButton(() => setItems(items.filter((_, i) => i !== index)))}
        </div>
      ))}
      </FrenchFields>
      <Actions
        onAdd={() => setItems([...items, { id: crypto.randomUUID(), sort: items.length, title: { en: "", fr: "" }, body: { en: "", fr: "" } }])}
        onSave={async () => {
          const result = await saveContent({ kind: "process", items });
          setItems((result.value as { items: ProcessStep[] }).items);
          setNotice(result.notice);
        }}
      />
    </div>
  );
}

export function QuestionsForm({ initial }: { initial: Question[] }) {
  const [items, setItems] = useState(initial);
  const [notice, setNotice] = useState<NoticeState | null>(null);
  return (
    <div>
      <Notice notice={notice} onClose={() => setNotice(null)} />
      <FrenchFields>
      {items.map((item, index) => (
        <div key={item.id} className="panel mt-4">
          <PairField label="Question" value={item.question} onChange={(question) => setItems(items.map((row, i) => (i === index ? { ...row, question } : row)))} />
          <PairField label="Answer" rows={3} value={item.answer} onChange={(answer) => setItems(items.map((row, i) => (i === index ? { ...row, answer } : row)))} />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={item.published} onChange={(event) => setItems(items.map((row, i) => (i === index ? { ...row, published: event.target.checked } : row)))} />
            Published
          </label>
          {removeButton(() => setItems(items.filter((_, i) => i !== index)))}
        </div>
      ))}
      </FrenchFields>
      <Actions
        onAdd={() => setItems([...items, { id: crypto.randomUUID(), sort: items.length, published: true, question: { en: "", fr: "" }, answer: { en: "", fr: "" } }])}
        onSave={async () => {
          const result = await saveContent({ kind: "questions", items });
          setItems((result.value as { items: Question[] }).items);
          setNotice(result.notice);
        }}
      />
    </div>
  );
}

export function QuotesForm({ initial }: { initial: Quote[] }) {
  const [items, setItems] = useState(initial);
  const [notice, setNotice] = useState<NoticeState | null>(null);
  return (
    <div>
      <Notice notice={notice} onClose={() => setNotice(null)} />
      <p className="mb-4 max-w-xl text-sm leading-6 text-muted">Use words the bride actually said.</p>
      <FrenchFields>
      {items.map((item, index) => (
        <div key={item.id} className="panel mt-4">
          <PairField label="Quote" rows={3} value={item.quote} onChange={(quote) => setItems(items.map((row, i) => (i === index ? { ...row, quote } : row)))} />
          <label className="grid gap-2 text-[0.68rem] uppercase tracking-[0.16em] text-muted">
            Name
            <input className="field" value={item.name} onChange={(event) => setItems(items.map((row, i) => (i === index ? { ...row, name: event.target.value } : row)))} />
          </label>
          <PairField label="Detail" value={item.detail} onChange={(detail) => setItems(items.map((row, i) => (i === index ? { ...row, detail } : row)))} />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={item.published} onChange={(event) => setItems(items.map((row, i) => (i === index ? { ...row, published: event.target.checked } : row)))} />
            Published
          </label>
          {removeButton(() => setItems(items.filter((_, i) => i !== index)))}
        </div>
      ))}
      </FrenchFields>
      <Actions
        onAdd={() => setItems([...items, { id: crypto.randomUUID(), sort: items.length, published: true, quote: { en: "", fr: "" }, name: "", detail: { en: "", fr: "" } }])}
        onSave={async () => {
          const result = await saveContent({ kind: "quotes", items });
          setItems((result.value as { items: Quote[] }).items);
          setNotice(result.notice);
        }}
      />
    </div>
  );
}

export function CollaboratorsForm({ initial }: { initial: Collaborator[] }) {
  const [items, setItems] = useState(initial);
  const [notice, setNotice] = useState<NoticeState | null>(null);
  return (
    <div>
      <Notice notice={notice} onClose={() => setNotice(null)} />
      <FrenchFields>
      {items.map((item, index) => (
        <div key={item.id} className="panel mt-4">
          <label className="grid gap-2 text-[0.68rem] uppercase tracking-[0.16em] text-muted">
            Name
            <input className="field" value={item.name} onChange={(event) => setItems(items.map((row, i) => (i === index ? { ...row, name: event.target.value } : row)))} />
          </label>
          <PairField label="Role" value={item.role} onChange={(role) => setItems(items.map((row, i) => (i === index ? { ...row, role } : row)))} />
          <label className="grid gap-2 text-[0.68rem] uppercase tracking-[0.16em] text-muted">
            Instagram
            <input className="field" value={item.url} onChange={(event) => setItems(items.map((row, i) => (i === index ? { ...row, url: event.target.value } : row)))} />
          </label>
          {item.url ? (
            <a href={item.url} target="_blank" rel="noreferrer" className="text-[0.68rem] uppercase tracking-[0.16em] text-accent">
              Open Instagram
            </a>
          ) : null}
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={item.published} onChange={(event) => setItems(items.map((row, i) => (i === index ? { ...row, published: event.target.checked } : row)))} />
            Published
          </label>
          {removeButton(() => setItems(items.filter((_, i) => i !== index)))}
        </div>
      ))}
      </FrenchFields>
      <Actions
        onAdd={() => setItems([...items, { id: crypto.randomUUID(), sort: items.length, published: true, name: "", role: { en: "", fr: "" }, url: "" }])}
        onSave={async () => {
          const result = await saveContent({ kind: "collaborators", items });
          setItems((result.value as { items: Collaborator[] }).items);
          setNotice(result.notice);
        }}
      />
    </div>
  );
}

export function PoliciesForm({ initial, draft }: { initial: PolicySection[]; draft: boolean }) {
  const [items, setItems] = useState(initial);
  const [isDraft, setDraft] = useState(draft);
  const [notice, setNotice] = useState<NoticeState | null>(null);
  return (
    <div>
      <Notice notice={notice} onClose={() => setNotice(null)} />
      <FrenchFields>
      <label className="mt-4 flex items-center gap-2 text-sm">
        <input type="checkbox" checked={isDraft} onChange={(event) => setDraft(event.target.checked)} />
        Mark as a draft for approval
      </label>
      {items.map((item, index) => (
        <div key={item.id} className="panel mt-4">
          <PairField label="Title" value={item.title} onChange={(title) => setItems(items.map((row, i) => (i === index ? { ...row, title } : row)))} />
          <PairField label="Text" rows={4} value={item.body} onChange={(body) => setItems(items.map((row, i) => (i === index ? { ...row, body } : row)))} />
          {removeButton(() => setItems(items.filter((_, i) => i !== index)))}
        </div>
      ))}
      </FrenchFields>
      <Actions
        onAdd={() => setItems([...items, { id: crypto.randomUUID(), sort: items.length, title: { en: "", fr: "" }, body: { en: "", fr: "" } }])}
        onSave={async () => {
          const result = await saveContent({ kind: "policies", items, draft: isDraft });
          setItems((result.value as { items: PolicySection[] }).items);
          setNotice(result.notice);
        }}
      />
    </div>
  );
}

export function StoryForm({ initial }: { initial: Story }) {
  const [story, setStory] = useState(initial);
  const [notice, setNotice] = useState<NoticeState | null>(null);
  return (
    <div className="grid max-w-3xl gap-4">
      <Notice notice={notice} onClose={() => setNotice(null)} />
      <FrenchFields>
      <PairField label="Tagline" value={story.tagline} onChange={(tagline) => setStory({ ...story, tagline })} />
      <PairField label="Cities" value={story.locations} onChange={(locations) => setStory({ ...story, locations })} />
      <PairField label="Manifesto" rows={4} value={story.manifesto} onChange={(manifesto) => setStory({ ...story, manifesto })} />
      <PairField label="About" rows={8} value={story.about} onChange={(about) => setStory({ ...story, about })} />
      </FrenchFields>
      <button
        type="button"
        className="btn w-fit"
        onClick={async () => {
          const result = await saveContent({ kind: "story", story });
          setStory((result.value as { story: Story }).story);
          setNotice(result.notice);
        }}
      >
        Save
      </button>
    </div>
  );
}

export function SettingsForm({ initial }: { initial: Settings }) {
  const [settings, setSettings] = useState(initial);
  const [notice, setNotice] = useState<NoticeState | null>(null);
  return (
    <div className="grid max-w-xl gap-4">
      <Notice notice={notice} onClose={() => setNotice(null)} />
      <label className="grid gap-2 text-[0.68rem] uppercase tracking-[0.16em] text-muted">
        Enquiry email
        <input className="field" value={settings.enquiryEmail} onChange={(event) => setSettings({ ...settings, enquiryEmail: event.target.value })} />
      </label>
      <label className="grid gap-2 text-[0.68rem] uppercase tracking-[0.16em] text-muted">
        Instagram link
        <input className="field" value={settings.instagramUrl} onChange={(event) => setSettings({ ...settings, instagramUrl: event.target.value })} />
      </label>
      <label className="grid gap-2 text-[0.68rem] uppercase tracking-[0.16em] text-muted">
        TikTok link
        <input className="field" value={settings.tiktokUrl} onChange={(event) => setSettings({ ...settings, tiktokUrl: event.target.value })} />
      </label>
      <label className="grid gap-2 text-[0.68rem] uppercase tracking-[0.16em] text-muted">
        WhatsApp number
        <input
          className="field"
          inputMode="tel"
          placeholder="237600000000"
          value={settings.whatsappNumber}
          onChange={(event) => setSettings({ ...settings, whatsappNumber: event.target.value })}
        />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={settings.showWhatsapp} onChange={(event) => setSettings({ ...settings, showWhatsapp: event.target.checked })} />
        Show WhatsApp on the home page
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={settings.showCollaborators} onChange={(event) => setSettings({ ...settings, showCollaborators: event.target.checked })} />
        Show makers on the site
      </label>
      <button
        type="button"
        className="btn w-fit"
        onClick={async () => {
          const result = await saveContent({ kind: "settings", settings });
          setNotice(result.notice);
        }}
      >
        Save
      </button>
    </div>
  );
}

export function CouplesForm({ initial }: { initial: Couple[] }) {
  const [items, setItems] = useState(initial);
  const [notice, setNotice] = useState<NoticeState | null>(null);
  return (
    <div>
      <Notice notice={notice} onClose={() => setNotice(null)} />
      <FrenchFields>
        {items.map((item, index) => (
          <div key={item.id} className="panel mt-4">
            <PairField
              label="Couple names"
              value={item.names}
              onChange={(names) => setItems(items.map((row, i) => (i === index ? { ...row, names } : row)))}
            />
            <label className="mt-3 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={item.published}
                onChange={(event) => setItems(items.map((row, i) => (i === index ? { ...row, published: event.target.checked } : row)))}
              />
              Publish
            </label>
            <div className="mt-3">{removeButton(() => setItems(items.filter((_, i) => i !== index)))}</div>
          </div>
        ))}
      </FrenchFields>
      <Actions
        onAdd={() =>
          setItems([
            ...items,
            { id: crypto.randomUUID(), slug: "", sort: items.length, published: true, names: { en: "", fr: "" } },
          ])
        }
        onSave={async () => {
          const result = await saveContent({ kind: "couples", items });
          setItems((result.value as { items: Couple[] }).items);
          setNotice(result.notice);
        }}
      />
    </div>
  );
}

export function IllustrationsForm({ initial }: { initial: Illustrations }) {
  const [section, setSection] = useState(initial);
  const [notice, setNotice] = useState<NoticeState | null>(null);
  const [busy, setBusy] = useState(false);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    const form = new FormData();
    Array.from(files).forEach((file) => form.append("files", file));
    const response = await fetch("/api/admin/illustrations/images", { method: "POST", body: form });
    const payload = (await response.json().catch(() => null)) as { error?: string; images?: Illustrations["images"] } | null;
    setBusy(false);
    if (!response.ok || !payload?.images) {
      setNotice({ tone: "error", text: payload?.error || "Could not add the drawing." });
      return;
    }
    setSection((current) => ({ ...current, images: [...current.images, ...(payload.images ?? [])] }));
    setNotice({ tone: "success", text: "Drawing added." });
  }

  async function removeImage(id: string) {
    const response = await fetch(`/api/admin/illustrations/images/${id}`, { method: "DELETE" });
    const payload = (await response.json().catch(() => null)) as { error?: string } | null;
    if (!response.ok) {
      setNotice({ tone: "error", text: payload?.error || "Could not remove the drawing." });
      return;
    }
    setSection((current) => ({ ...current, images: current.images.filter((image) => image.id !== id) }));
  }

  return (
    <div>
      <Notice notice={notice} onClose={() => setNotice(null)} />
      <label className="mb-6 flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={section.published}
          onChange={(event) => setSection({ ...section, published: event.target.checked })}
        />
        Show this section on the home page
      </label>
      <FrenchFields>
        <PairField label="Small heading" value={section.eyebrow} onChange={(eyebrow) => setSection({ ...section, eyebrow })} />
        <PairField label="The words" value={section.body} onChange={(body) => setSection({ ...section, body })} rows={6} />
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {section.images.map((image) => (
          <figure key={image.id} className="panel">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image.path} alt={image.alt.en || "Illustration"} className="aspect-[4/5] w-full object-cover" />
            <div className="mt-3">
              <PairField
                label="Caption"
                value={image.alt}
                onChange={(alt) =>
                  setSection({
                    ...section,
                    images: section.images.map((item) => (item.id === image.id ? { ...item, alt } : item)),
                  })
                }
              />
            </div>
            <button type="button" className="btn-line mt-3" onClick={() => removeImage(image.id)}>
              Remove
            </button>
          </figure>
        ))}
      </div>
      </FrenchFields>
      <label className="btn mt-6 inline-block">
        {busy ? "Adding" : "Add drawings"}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          className="sr-only"
          disabled={busy}
          onChange={(event) => {
            void upload(event.target.files);
            event.target.value = "";
          }}
        />
      </label>
      <Actions
        onSave={async () => {
          const result = await saveContent({ kind: "illustrations", illustrations: section });
          const saved = (result.value as { illustrations?: Illustrations }).illustrations;
          if (saved) setSection(saved);
          setNotice(result.notice);
        }}
      />
    </div>
  );
}
