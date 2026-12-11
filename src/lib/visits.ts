import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

type VisitFile = {
  pages: Record<string, { views: number; people: string[] }>;
};

export type PageStat = {
  path: string;
  views: number;
  people: number;
};

const filePath = path.join(process.cwd(), "data", "visits.json");
let chain: Promise<unknown> = Promise.resolve();

function withLock<T>(fn: () => Promise<T>) {
  const run = chain.then(fn, fn);
  chain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

async function read(): Promise<VisitFile> {
  try {
    const raw = await readFile(filePath, "utf8");
    const parsed = JSON.parse(raw) as VisitFile;
    return parsed?.pages ? parsed : { pages: {} };
  } catch {
    return { pages: {} };
  }
}

async function write(file: VisitFile) {
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, JSON.stringify(file, null, 2));
}

export function recordVisit(pagePath: string, visitor: string) {
  return withLock(async () => {
    const file = await read();
    const page = file.pages[pagePath] ?? { views: 0, people: [] };
    page.views += 1;
    if (visitor && !page.people.includes(visitor) && page.people.length < 2000) {
      page.people.push(visitor);
    }
    file.pages[pagePath] = page;
    await write(file);
  });
}

export async function listVisits(): Promise<PageStat[]> {
  const file = await read();
  return Object.entries(file.pages)
    .map(([pagePath, page]) => ({
      path: pagePath,
      views: page.views,
      people: page.people.length,
    }))
    .sort((a, b) => b.views - a.views);
}
