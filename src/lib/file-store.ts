import { mkdir, readFile, unlink, writeFile } from "fs/promises";
import path from "path";
import { parseIllustrations } from "./parse";
import { seed } from "./seed";
import type { Store } from "./types";

const filePath = path.join(process.cwd(), "data", "store.json");
const demoPath = path.join(process.cwd(), "content", "demo-store.json");

let chain: Promise<unknown> = Promise.resolve();

function withLock<T>(fn: () => Promise<T>) {
  const run = chain.then(fn, fn);
  chain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

async function read(): Promise<Store> {
  try {
    const raw = await readFile(filePath, "utf8");
    const store = JSON.parse(raw) as Store;
    store.settings = {
      enquiryEmail: store.settings?.enquiryEmail ?? "",
      instagramUrl: store.settings?.instagramUrl ?? "",
      tiktokUrl: store.settings?.tiktokUrl ?? "",
      showCollaborators: Boolean(store.settings?.showCollaborators),
      showWhatsapp: Boolean(store.settings?.showWhatsapp),
      whatsappNumber: String(store.settings?.whatsappNumber ?? "").replace(/[^\d]/g, ""),
    };
    store.illustrations = parseIllustrations(store.illustrations ?? seed.illustrations);
    store.couples = Array.isArray(store.couples) ? store.couples : [];
    store.looks = (store.looks ?? []).map((look) => ({ ...look, coupleId: look.coupleId ?? "" }));
    return store;
  } catch {
    const starter = await starterStore();
    await write(starter);
    return starter;
  }
}

async function starterStore(): Promise<Store> {
  try {
    const raw = await readFile(demoPath, "utf8");
    const store = JSON.parse(raw) as Store;
    store.illustrations = parseIllustrations(store.illustrations ?? seed.illustrations);
    return store;
  } catch {
    return structuredClone(seed);
  }
}

async function write(store: Store) {
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, JSON.stringify(store, null, 2));
}

export function readFileStore() {
  return withLock(read);
}

export function updateFileStore(mutator: (store: Store) => void) {
  return withLock(async () => {
    const store = await read();
    mutator(store);
    await write(store);
    return store;
  });
}

export async function removeUpload(publicPath: string) {
  if (!publicPath.startsWith("/uploads/")) return;
  const uploads = path.resolve(process.cwd(), "public", "uploads");
  const target = path.resolve(process.cwd(), "public", publicPath.slice(1));
  if (!target.startsWith(uploads)) return;
  await unlink(target).catch(() => undefined);
}
