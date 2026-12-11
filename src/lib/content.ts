import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { connection } from "next/server";
import { createId, uniqueSlug } from "./ids";
import { removeUpload, readFileStore, updateFileStore } from "./file-store";
import { parseIllustrations } from "./parse";
import { seed } from "./seed";
import {
  isSupabaseConfigured,
  supabaseAdmin,
  type AdminClient,
} from "./supabase";
import type {
  Collaborator,
  Couple,
  Credit,
  Enquiry,
  Localized,
  Look,
  Illustrations,
  LookImage,
  PolicySection,
  ProcessStep,
  Question,
  Quote,
  Service,
  Settings,
  Store,
  Story,
} from "./types";

let warning = "";

export function contentWarning() {
  return warning;
}

export function storageMode(): "file" | "supabase" {
  return isSupabaseConfigured() ? "supabase" : "file";
}

function loc(en: unknown, fr: unknown): Localized {
  return { en: String(en ?? ""), fr: String(fr ?? "") };
}

type LookRow = {
  id: string;
  slug: string;
  couple_id?: string | null;
  category: Look["category"];
  city: string;
  year: number | null;
  featured: boolean;
  published: boolean;
  sort: number;
  title_en: string;
  title_fr: string;
  story_en: string;
  story_fr: string;
};

function mapLook(row: LookRow, images: LookImage[], credits: Credit[]): Look {
  return {
    id: row.id,
    slug: row.slug,
    coupleId: row.couple_id ?? "",
    category: row.category,
    city: row.city,
    year: row.year,
    featured: row.featured,
    published: row.published,
    sort: row.sort,
    title: loc(row.title_en, row.title_fr),
    story: loc(row.story_en, row.story_fr),
    images,
    credits,
  };
}

async function ensureSupabaseSeed(db: AdminClient) {
  const { data, error } = await db.from("site_settings").select("id").eq("id", 1).maybeSingle();
  if (error) throw error;
  if (data) return;

  const story = seed.story;
  const settings = seed.settings;
  const { error: settingsError } = await db.from("site_settings").insert({
    id: 1,
    enquiry_email: settings.enquiryEmail,
    instagram_url: settings.instagramUrl,
    tiktok_url: settings.tiktokUrl,
    show_collaborators: settings.showCollaborators,
    show_whatsapp: settings.showWhatsapp,
    whatsapp_number: settings.whatsappNumber,
    tagline_en: story.tagline.en,
    tagline_fr: story.tagline.fr,
    locations_en: story.locations.en,
    locations_fr: story.locations.fr,
    manifesto_en: story.manifesto.en,
    manifesto_fr: story.manifesto.fr,
    about_en: story.about.en,
    about_fr: story.about.fr,
    policies_draft: story.policiesDraft,
  });
  if (settingsError) throw settingsError;

  const insert = async (table: string, rows: Record<string, unknown>[]) => {
    if (!rows.length) return;
    const { error: insertError } = await db.from(table).insert(rows);
    if (insertError) throw insertError;
  };

  await insert(
    "services",
    seed.services.map((item) => ({
      id: item.id,
      sort: item.sort,
      published: item.published,
      show_price: item.showPrice,
      title_en: item.title.en,
      title_fr: item.title.fr,
      body_en: item.body.en,
      body_fr: item.body.fr,
      price_en: item.price.en,
      price_fr: item.price.fr,
    })),
  );
  await insert(
    "process_steps",
    seed.process.map((item) => ({
      id: item.id,
      sort: item.sort,
      title_en: item.title.en,
      title_fr: item.title.fr,
      body_en: item.body.en,
      body_fr: item.body.fr,
    })),
  );
  await insert(
    "questions",
    seed.questions.map((item) => ({
      id: item.id,
      sort: item.sort,
      published: item.published,
      question_en: item.question.en,
      question_fr: item.question.fr,
      answer_en: item.answer.en,
      answer_fr: item.answer.fr,
    })),
  );
  await insert(
    "policy_sections",
    seed.policies.map((item) => ({
      id: item.id,
      sort: item.sort,
      title_en: item.title.en,
      title_fr: item.title.fr,
      body_en: item.body.en,
      body_fr: item.body.fr,
    })),
  );
}

async function readSupabaseStore(): Promise<Store> {
  const db = supabaseAdmin();
  await ensureSupabaseSeed(db);
  const [
    settingsRes,
    servicesRes,
    processRes,
    questionsRes,
    quotesRes,
    collaboratorsRes,
    policiesRes,
    looksRes,
    imagesRes,
    creditsRes,
    enquiriesRes,
  ] = await Promise.all([
    db.from("site_settings").select("*").eq("id", 1).single(),
    db.from("services").select("*"),
    db.from("process_steps").select("*"),
    db.from("questions").select("*"),
    db.from("quotes").select("*"),
    db.from("collaborators").select("*"),
    db.from("policy_sections").select("*"),
    db.from("looks").select("*"),
    db.from("look_images").select("*"),
    db.from("look_credits").select("*"),
    db.from("enquiries").select("*"),
  ]);
  const firstError = [
    settingsRes,
    servicesRes,
    processRes,
    questionsRes,
    quotesRes,
    collaboratorsRes,
    policiesRes,
    looksRes,
    imagesRes,
    creditsRes,
    enquiriesRes,
  ].find((result) => result.error);
  if (firstError?.error) throw firstError.error;

  const settingsRow = settingsRes.data;
  const images = (imagesRes.data ?? []) as Array<{
    id: string;
    look_id: string;
    path: string;
    kind: LookImage["kind"];
    sort: number;
    alt_en: string;
    alt_fr: string;
  }>;
  const credits = (creditsRes.data ?? []) as Array<{
    id: string;
    look_id: string;
    role_en: string;
    role_fr: string;
    name: string;
    url: string;
    sort: number;
  }>;

  return {
    settings: {
      enquiryEmail: settingsRow.enquiry_email,
      instagramUrl: settingsRow.instagram_url,
      tiktokUrl: settingsRow.tiktok_url,
      showCollaborators: settingsRow.show_collaborators,
      showWhatsapp: Boolean(settingsRow.show_whatsapp),
      whatsappNumber: String(settingsRow.whatsapp_number ?? ""),
    },
    story: {
      tagline: loc(settingsRow.tagline_en, settingsRow.tagline_fr),
      locations: loc(settingsRow.locations_en, settingsRow.locations_fr),
      manifesto: loc(settingsRow.manifesto_en, settingsRow.manifesto_fr),
      about: loc(settingsRow.about_en, settingsRow.about_fr),
      policiesDraft: settingsRow.policies_draft,
    },
    illustrations: parseIllustrations(settingsRow.illustrations ?? seed.illustrations),
    services: (servicesRes.data ?? []).map((item) => ({
      id: item.id,
      sort: item.sort,
      published: item.published,
      showPrice: item.show_price,
      title: loc(item.title_en, item.title_fr),
      body: loc(item.body_en, item.body_fr),
      price: loc(item.price_en, item.price_fr),
    })),
    process: (processRes.data ?? []).map((item) => ({
      id: item.id,
      sort: item.sort,
      title: loc(item.title_en, item.title_fr),
      body: loc(item.body_en, item.body_fr),
    })),
    questions: (questionsRes.data ?? []).map((item) => ({
      id: item.id,
      sort: item.sort,
      published: item.published,
      question: loc(item.question_en, item.question_fr),
      answer: loc(item.answer_en, item.answer_fr),
    })),
    quotes: (quotesRes.data ?? []).map((item) => ({
      id: item.id,
      sort: item.sort,
      published: item.published,
      quote: loc(item.quote_en, item.quote_fr),
      name: item.name,
      detail: loc(item.detail_en, item.detail_fr),
    })),
    collaborators: (collaboratorsRes.data ?? []).map((item) => ({
      id: item.id,
      sort: item.sort,
      published: item.published,
      name: item.name,
      role: loc(item.role_en, item.role_fr),
      url: item.url,
    })),
    policies: (policiesRes.data ?? []).map((item) => ({
      id: item.id,
      sort: item.sort,
      title: loc(item.title_en, item.title_fr),
      body: loc(item.body_en, item.body_fr),
    })),
    couples: await readCouples(db),
    looks: ((looksRes.data ?? []) as LookRow[]).map((row) =>
      mapLook(
        row,
        images
          .filter((image) => image.look_id === row.id)
          .map((image) => ({
            id: image.id,
            path: image.path,
            kind: image.kind,
            sort: image.sort,
            alt: loc(image.alt_en, image.alt_fr),
          })),
        credits
          .filter((credit) => credit.look_id === row.id)
          .map((credit) => ({
            id: credit.id,
            role: loc(credit.role_en, credit.role_fr),
            name: credit.name,
            url: credit.url,
            sort: credit.sort,
          })),
      ),
    ),
    enquiries: (enquiriesRes.data ?? []).map((item) => ({
      id: item.id,
      createdAt: item.created_at,
      name: item.name,
      email: item.email,
      phone: item.phone,
      weddingDate: item.wedding_date,
      city: item.city,
      need: item.need,
      message: item.message,
      locale: item.locale === "fr" ? "fr" : "en",
      emailStatus: item.email_status,
      emailError: item.email_error ?? "",
    })),
  };
}

export async function getStore(): Promise<Store> {
  await connection();
  if (!isSupabaseConfigured()) {
    warning = "";
    return readFileStore();
  }
  try {
    const store = await readSupabaseStore();
    warning = "";
    return store;
  } catch (error) {
    warning = error instanceof Error ? error.message : "The studio library could not be read.";
    return structuredClone(seed);
  }
}

function requireDb() {
  if (!isSupabaseConfigured()) return null;
  return supabaseAdmin();
}

export async function saveLook(look: Look) {
  const db = requireDb();
  if (!db) {
    await updateFileStore((store) => {
      const slugs = store.looks.filter((item) => item.id !== look.id).map((item) => item.slug);
      look.slug = uniqueSlug(look.title.en || look.title.fr, slugs, look.slug);
      const index = store.looks.findIndex((item) => item.id === look.id);
      if (index === -1) {
        store.looks.push(look);
      } else {
        look.images = store.looks[index].images;
        store.looks[index] = look;
      }
    });
    return;
  }

  const existing = await db.from("looks").select("slug").neq("id", look.id);
  if (existing.error) throw existing.error;
  const slugs = (existing.data ?? []).map((row) => row.slug as string);
  look.slug = uniqueSlug(look.title.en || look.title.fr, slugs, look.slug);
  const { error } = await db.from("looks").upsert({
    id: look.id,
    slug: look.slug,
    couple_id: look.coupleId || null,
    category: look.category,
    city: look.city,
    year: look.year,
    featured: look.featured,
    published: look.published,
    sort: look.sort,
    title_en: look.title.en,
    title_fr: look.title.fr,
    story_en: look.story.en,
    story_fr: look.story.fr,
  });
  if (error) throw error;
  const { error: deleteError } = await db.from("look_credits").delete().eq("look_id", look.id);
  if (deleteError) throw deleteError;
  if (look.credits.length) {
    const { error: creditError } = await db.from("look_credits").insert(
      look.credits.map((credit) => ({
        id: credit.id,
        look_id: look.id,
        role_en: credit.role.en,
        role_fr: credit.role.fr,
        name: credit.name,
        url: credit.url,
        sort: credit.sort,
      })),
    );
    if (creditError) throw creditError;
  }
}

export async function deleteLook(id: string) {
  const db = requireDb();
  if (!db) {
    await updateFileStore((store) => {
      const look = store.looks.find((item) => item.id === id);
      look?.images.forEach((image) => {
        void removeUpload(image.path);
      });
      store.looks = store.looks.filter((item) => item.id !== id);
    });
    return;
  }
  const images = await db.from("look_images").select("path").eq("look_id", id);
  if (images.error) throw images.error;
  for (const image of images.data ?? []) {
    await removeStoredImage(db, image.path);
  }
  const { error } = await db.from("looks").delete().eq("id", id);
  if (error) throw error;
}

const allowedTypes: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export async function addLookImages(
  lookId: string,
  files: { bytes: Buffer; type: string; name: string }[],
  kind: LookImage["kind"],
) {
  const created: LookImage[] = [];
  const db = requireDb();
  const store = db ? null : await readFileStore();
  const look = store?.looks.find((item) => item.id === lookId);
  if (!db && !look) throw new Error("Look not found");
  if (db) {
    const found = await db.from("looks").select("id").eq("id", lookId).maybeSingle();
    if (found.error) throw found.error;
    if (!found.data) throw new Error("Look not found");
  }
  let sort = look ? look.images.length : 0;
  if (db) {
    const count = await db.from("look_images").select("id").eq("look_id", lookId);
    if (count.error) throw count.error;
    sort = count.data?.length ?? 0;
  }

  for (const file of files) {
    const ext = allowedTypes[file.type];
    if (!ext) throw new Error("Use a JPG, PNG, WEBP, or GIF image.");
    if (file.bytes.length > 12 * 1024 * 1024) throw new Error("Each image must be under 12 MB.");
    const id = createId();
    let publicPath = "";
    if (!db) {
      const filename = `${id}.${ext}`;
      const dir = path.join(process.cwd(), "public", "uploads");
      await mkdir(dir, { recursive: true });
      await writeFile(path.join(dir, filename), file.bytes);
      publicPath = `/uploads/${filename}`;
    } else {
      const key = `${lookId}/${id}.${ext}`;
      const upload = await db.storage.from("looks").upload(key, file.bytes, {
        contentType: file.type,
        upsert: false,
      });
      if (upload.error) throw upload.error;
      publicPath = db.storage.from("looks").getPublicUrl(key).data.publicUrl;
    }
    const image: LookImage = {
      id,
      path: publicPath,
      kind,
      sort,
      alt: { en: "", fr: "" },
    };
    created.push(image);
    sort += 1;
  }

  if (!db) {
    await updateFileStore((current) => {
      const target = current.looks.find((item) => item.id === lookId);
      if (!target) return;
      target.images.push(...created);
    });
  } else {
    const { error } = await db.from("look_images").insert(
      created.map((image) => ({
        id: image.id,
        look_id: lookId,
        path: image.path,
        kind: image.kind,
        sort: image.sort,
        alt_en: "",
        alt_fr: "",
      })),
    );
    if (error) throw error;
  }
  return created;
}

export async function updateLookImage(lookId: string, image: LookImage) {
  const db = requireDb();
  if (!db) {
    await updateFileStore((store) => {
      const look = store.looks.find((item) => item.id === lookId);
      const current = look?.images.find((item) => item.id === image.id);
      if (current) Object.assign(current, image);
    });
    return;
  }
  const { error } = await db
    .from("look_images")
    .update({
      kind: image.kind,
      sort: image.sort,
      alt_en: image.alt.en,
      alt_fr: image.alt.fr,
    })
    .eq("id", image.id)
    .eq("look_id", lookId);
  if (error) throw error;
}

export async function reorderLookImages(lookId: string, ids: string[]) {
  const db = requireDb();
  if (!db) {
    await updateFileStore((store) => {
      const look = store.looks.find((item) => item.id === lookId);
      if (!look) return;
      const map = new Map(look.images.map((image) => [image.id, image]));
      look.images = ids.flatMap((id, index) => {
        const image = map.get(id);
        if (!image) return [];
        image.sort = index;
        return [image];
      });
    });
    return;
  }
  await Promise.all(
    ids.map((id, sort) => db.from("look_images").update({ sort }).eq("id", id).eq("look_id", lookId)),
  );
}

async function removeStoredImage(db: AdminClient, publicPath: string) {
  const marker = "/object/public/looks/";
  const index = publicPath.indexOf(marker);
  if (index === -1) {
    await removeUpload(publicPath);
    return;
  }
  const key = decodeURIComponent(publicPath.slice(index + marker.length));
  await db.storage.from("looks").remove([key]);
}

export async function deleteLookImage(lookId: string, imageId: string) {
  const db = requireDb();
  if (!db) {
    await updateFileStore((store) => {
      const look = store.looks.find((item) => item.id === lookId);
      const image = look?.images.find((item) => item.id === imageId);
      if (image) void removeUpload(image.path);
      if (look) look.images = look.images.filter((item) => item.id !== imageId);
    });
    return;
  }
  const found = await db.from("look_images").select("path").eq("id", imageId).maybeSingle();
  if (found.error) throw found.error;
  if (found.data?.path) await removeStoredImage(db, found.data.path);
  const { error } = await db.from("look_images").delete().eq("id", imageId).eq("look_id", lookId);
  if (error) throw error;
}

async function replaceTable(table: string, rows: Record<string, unknown>[]) {
  const db = supabaseAdmin();
  const { error: deleteError } = await db.from(table).delete().neq("id", "00000000-0000-0000-0000-000000000000");
  if (deleteError) throw deleteError;
  if (!rows.length) return;
  const { error } = await db.from(table).insert(rows);
  if (error) throw error;
}

async function readCouples(db: AdminClient): Promise<Couple[]> {
  const result = await db.from("couples").select("*");
  if (result.error) return [];
  return (result.data ?? []).map((item) => ({
    id: item.id as string,
    slug: item.slug as string,
    sort: item.sort as number,
    published: item.published as boolean,
    names: loc(item.names_en, item.names_fr),
  }));
}

export async function saveCouples(items: Couple[]) {
  const taken: string[] = [];
  const next = items
    .filter((item) => item.names.en.trim() || item.names.fr.trim())
    .map((item, index) => {
      const slug = uniqueSlug(item.names.en || item.names.fr, taken, item.slug);
      taken.push(slug);
      return { ...item, slug, sort: index };
    });
  if (!requireDb()) {
    await updateFileStore((store) => {
      store.couples = next;
    });
    return;
  }
  await replaceTable(
    "couples",
    next.map((item) => ({
      id: item.id,
      slug: item.slug,
      sort: item.sort,
      published: item.published,
      names_en: item.names.en,
      names_fr: item.names.fr,
    })),
  );
}

export async function saveServices(items: Service[]) {
  if (!requireDb()) {
    await updateFileStore((store) => {
      store.services = items;
    });
    return;
  }
  await replaceTable(
    "services",
    items.map((item) => ({
      id: item.id,
      sort: item.sort,
      published: item.published,
      show_price: item.showPrice,
      title_en: item.title.en,
      title_fr: item.title.fr,
      body_en: item.body.en,
      body_fr: item.body.fr,
      price_en: item.price.en,
      price_fr: item.price.fr,
    })),
  );
}

export async function saveProcess(items: ProcessStep[]) {
  if (!requireDb()) {
    await updateFileStore((store) => {
      store.process = items;
    });
    return;
  }
  await replaceTable(
    "process_steps",
    items.map((item) => ({
      id: item.id,
      sort: item.sort,
      title_en: item.title.en,
      title_fr: item.title.fr,
      body_en: item.body.en,
      body_fr: item.body.fr,
    })),
  );
}

export async function saveQuestions(items: Question[]) {
  if (!requireDb()) {
    await updateFileStore((store) => {
      store.questions = items;
    });
    return;
  }
  await replaceTable(
    "questions",
    items.map((item) => ({
      id: item.id,
      sort: item.sort,
      published: item.published,
      question_en: item.question.en,
      question_fr: item.question.fr,
      answer_en: item.answer.en,
      answer_fr: item.answer.fr,
    })),
  );
}

export async function saveQuotes(items: Quote[]) {
  if (!requireDb()) {
    await updateFileStore((store) => {
      store.quotes = items;
    });
    return;
  }
  await replaceTable(
    "quotes",
    items.map((item) => ({
      id: item.id,
      sort: item.sort,
      published: item.published,
      quote_en: item.quote.en,
      quote_fr: item.quote.fr,
      name: item.name,
      detail_en: item.detail.en,
      detail_fr: item.detail.fr,
    })),
  );
}

export async function saveCollaborators(items: Collaborator[]) {
  if (!requireDb()) {
    await updateFileStore((store) => {
      store.collaborators = items;
    });
    return;
  }
  await replaceTable(
    "collaborators",
    items.map((item) => ({
      id: item.id,
      sort: item.sort,
      published: item.published,
      name: item.name,
      role_en: item.role.en,
      role_fr: item.role.fr,
      url: item.url,
    })),
  );
}

export async function savePolicies(items: PolicySection[], draft: boolean) {
  if (!requireDb()) {
    await updateFileStore((store) => {
      store.policies = items;
      store.story.policiesDraft = draft;
    });
    return;
  }
  await replaceTable(
    "policy_sections",
    items.map((item) => ({
      id: item.id,
      sort: item.sort,
      title_en: item.title.en,
      title_fr: item.title.fr,
      body_en: item.body.en,
      body_fr: item.body.fr,
    })),
  );
  const { error } = await supabaseAdmin().from("site_settings").update({ policies_draft: draft }).eq("id", 1);
  if (error) throw error;
}

export async function saveStory(story: Story) {
  if (!requireDb()) {
    await updateFileStore((store) => {
      store.story = story;
    });
    return;
  }
  const { error } = await supabaseAdmin()
    .from("site_settings")
    .update({
      tagline_en: story.tagline.en,
      tagline_fr: story.tagline.fr,
      locations_en: story.locations.en,
      locations_fr: story.locations.fr,
      manifesto_en: story.manifesto.en,
      manifesto_fr: story.manifesto.fr,
      about_en: story.about.en,
      about_fr: story.about.fr,
      policies_draft: story.policiesDraft,
    })
    .eq("id", 1);
  if (error) throw error;
}

export async function saveIllustrations(illustrations: Illustrations) {
  if (!requireDb()) {
    await updateFileStore((store) => {
      store.illustrations = illustrations;
    });
    return;
  }
  const { error } = await supabaseAdmin().from("site_settings").update({ illustrations }).eq("id", 1);
  if (error) throw error;
}

export async function addIllustrationImages(files: { bytes: Buffer; type: string; name: string }[]) {
  const created: Illustrations["images"] = [];
  const db = requireDb();
  const store = db ? null : await readFileStore();
  let sort = store?.illustrations.images.length ?? 0;
  if (db) {
    const current = await db.from("site_settings").select("illustrations").eq("id", 1).single();
    if (current.error) throw current.error;
    sort = parseIllustrations(current.data.illustrations).images.length;
  }

  for (const file of files) {
    const ext = allowedTypes[file.type];
    if (!ext) throw new Error("Use a JPG, PNG, WEBP, or GIF image.");
    if (file.bytes.length > 12 * 1024 * 1024) throw new Error("Each image must be under 12 MB.");
    const id = createId();
    let publicPath = "";
    if (!db) {
      const filename = `${id}.${ext}`;
      const dir = path.join(process.cwd(), "public", "uploads");
      await mkdir(dir, { recursive: true });
      await writeFile(path.join(dir, filename), file.bytes);
      publicPath = `/uploads/${filename}`;
    } else {
      const key = `illustrations/${id}.${ext}`;
      const upload = await db.storage.from("looks").upload(key, file.bytes, { contentType: file.type, upsert: false });
      if (upload.error) throw upload.error;
      publicPath = db.storage.from("looks").getPublicUrl(key).data.publicUrl;
    }
    created.push({ id, path: publicPath, sort, alt: { en: "", fr: "" } });
    sort += 1;
  }

  if (!db) {
    await updateFileStore((current) => {
      current.illustrations.images.push(...created);
    });
    return created;
  }
  const current = await db.from("site_settings").select("illustrations").eq("id", 1).single();
  if (current.error) throw current.error;
  const illustrations = parseIllustrations(current.data.illustrations);
  illustrations.images.push(...created);
  const { error } = await db.from("site_settings").update({ illustrations }).eq("id", 1);
  if (error) throw error;
  return created;
}

export async function removeIllustrationImage(imageId: string) {
  if (!requireDb()) {
    let publicPath = "";
    await updateFileStore((store) => {
      const image = store.illustrations.images.find((item) => item.id === imageId);
      publicPath = image?.path ?? "";
      store.illustrations.images = store.illustrations.images.filter((item) => item.id !== imageId);
    });
    if (publicPath) await removeUpload(publicPath);
    return;
  }
  const db = supabaseAdmin();
  const current = await db.from("site_settings").select("illustrations").eq("id", 1).single();
  if (current.error) throw current.error;
  const illustrations = parseIllustrations(current.data.illustrations);
  illustrations.images = illustrations.images.filter((item) => item.id !== imageId);
  const { error } = await db.from("site_settings").update({ illustrations }).eq("id", 1);
  if (error) throw error;
}

export async function saveSettings(settings: Settings) {
  if (!requireDb()) {
    await updateFileStore((store) => {
      store.settings = settings;
    });
    return;
  }
  const { error } = await supabaseAdmin()
    .from("site_settings")
    .update({
      enquiry_email: settings.enquiryEmail,
      instagram_url: settings.instagramUrl,
      tiktok_url: settings.tiktokUrl,
      show_collaborators: settings.showCollaborators,
      show_whatsapp: settings.showWhatsapp,
      whatsapp_number: settings.whatsappNumber,
    })
    .eq("id", 1);
  if (error) throw error;
}

export async function addEnquiry(enquiry: Enquiry) {
  if (!requireDb()) {
    await updateFileStore((store) => {
      store.enquiries.unshift(enquiry);
    });
    return;
  }
  const { error } = await supabaseAdmin().from("enquiries").insert({
    id: enquiry.id,
    name: enquiry.name,
    email: enquiry.email,
    phone: enquiry.phone,
    wedding_date: enquiry.weddingDate,
    city: enquiry.city,
    need: enquiry.need,
    message: enquiry.message,
    locale: enquiry.locale,
    email_status: enquiry.emailStatus,
    email_error: enquiry.emailError,
  });
  if (error) throw error;
}

export async function updateEnquiryStatus(id: string, emailStatus: Enquiry["emailStatus"], emailError: string) {
  if (!requireDb()) {
    await updateFileStore((store) => {
      const enquiry = store.enquiries.find((item) => item.id === id);
      if (!enquiry) return;
      enquiry.emailStatus = emailStatus;
      enquiry.emailError = emailError;
    });
    return;
  }
  const { error } = await supabaseAdmin()
    .from("enquiries")
    .update({ email_status: emailStatus, email_error: emailError })
    .eq("id", id);
  if (error) throw error;
}
