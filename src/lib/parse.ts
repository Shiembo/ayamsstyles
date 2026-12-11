import { categories, type Category, type Collaborator, type Couple, type Credit, type Illustrations, type Localized, type Look, type PolicySection, type ProcessStep, type Question, type Quote, type Service, type Settings, type Story } from "./types";

function record(value: unknown) {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

function str(value: unknown, max = 4000) {
  return String(value ?? "").slice(0, max);
}

function loc(value: unknown, max = 4000): Localized {
  const item = record(value);
  return { en: str(item.en, max), fr: str(item.fr, max) };
}

function bool(value: unknown) {
  return value === true || value === "true";
}

function num(value: unknown) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function parseCredits(value: unknown): Credit[] {
  if (!Array.isArray(value)) return [];
  return value.map((item, index) => {
    const credit = record(item);
    return {
      id: str(credit.id, 80) || crypto.randomUUID(),
      role: loc(credit.role, 120),
      name: str(credit.name, 160),
      url: str(credit.url, 300),
      sort: index,
    };
  });
}

export function parseLook(body: unknown) {
  const item = record(body);
  const category = str(item.category, 40);
  const year = item.year === "" || item.year === null || item.year === undefined ? null : num(item.year);
  return {
    id: str(item.id, 80),
    coupleId: str(item.coupleId, 80),
    category: (categories as readonly string[]).includes(category) ? (category as Category) : "traditional",
    city: str(item.city, 120),
    year,
    featured: bool(item.featured),
    published: bool(item.published),
    sort: num(item.sort),
    title: loc(item.title, 180),
    story: loc(item.story, 5000),
    credits: parseCredits(item.credits).filter((credit) => credit.name.trim()),
  };
}

export function asLook(body: unknown, id: string): Look {
  const parsed = parseLook(body);
  return {
    ...parsed,
    id,
    slug: "",
    images: [],
  };
}

export function parseCouples(value: unknown): Couple[] {
  if (!Array.isArray(value)) return [];
  return value.map((item, index) => {
    const couple = record(item);
    return {
      id: str(couple.id, 80) || crypto.randomUUID(),
      slug: str(couple.slug, 180),
      sort: index,
      published: couple.published !== false,
      names: loc(couple.names, 180),
    };
  });
}

export function parseServices(value: unknown): Service[] {
  if (!Array.isArray(value)) return [];
  return value.map((item, index) => {
    const service = record(item);
    return {
      id: str(service.id, 80) || crypto.randomUUID(),
      sort: index,
      published: service.published !== false,
      showPrice: bool(service.showPrice),
      title: loc(service.title, 180),
      body: loc(service.body),
      price: loc(service.price, 80),
    };
  });
}

export function parseProcess(value: unknown): ProcessStep[] {
  if (!Array.isArray(value)) return [];
  return value.map((item, index) => {
    const step = record(item);
    return {
      id: str(step.id, 80) || crypto.randomUUID(),
      sort: index,
      title: loc(step.title, 180),
      body: loc(step.body),
    };
  });
}

export function parseQuestions(value: unknown): Question[] {
  if (!Array.isArray(value)) return [];
  return value.map((item, index) => {
    const question = record(item);
    return {
      id: str(question.id, 80) || crypto.randomUUID(),
      sort: index,
      published: question.published !== false,
      question: loc(question.question, 300),
      answer: loc(question.answer),
    };
  });
}

export function parseQuotes(value: unknown): Quote[] {
  if (!Array.isArray(value)) return [];
  return value.map((item, index) => {
    const quote = record(item);
    return {
      id: str(quote.id, 80) || crypto.randomUUID(),
      sort: index,
      published: quote.published !== false,
      quote: loc(quote.quote),
      name: str(quote.name, 120),
      detail: loc(quote.detail, 160),
    };
  });
}

export function parseCollaborators(value: unknown): Collaborator[] {
  if (!Array.isArray(value)) return [];
  return value.map((item, index) => {
    const person = record(item);
    return {
      id: str(person.id, 80) || crypto.randomUUID(),
      sort: index,
      published: person.published !== false,
      name: str(person.name, 160),
      role: loc(person.role, 180),
      url: str(person.url, 300),
    };
  });
}

export function parsePolicies(value: unknown): PolicySection[] {
  if (!Array.isArray(value)) return [];
  return value.map((item, index) => {
    const section = record(item);
    return {
      id: str(section.id, 80) || crypto.randomUUID(),
      sort: index,
      title: loc(section.title, 180),
      body: loc(section.body),
    };
  });
}

export function parseIllustrations(value: unknown): Illustrations {
  const item = record(value);
  const images = Array.isArray(item.images) ? item.images : [];
  return {
    published: item.published !== false,
    eyebrow: loc(item.eyebrow, 160),
    body: loc(item.body, 4000),
    images: images
      .map((image, index) => {
        const row = record(image);
        const path = str(row.path, 300);
        return {
          id: str(row.id, 80) || crypto.randomUUID(),
          path,
          sort: index,
          alt: loc(row.alt, 180),
        };
      })
      .filter((image) => image.path.startsWith("/")),
  };
}

export function parseStory(value: unknown): Story {
  const item = record(value);
  return {
    tagline: loc(item.tagline, 180),
    locations: loc(item.locations, 180),
    manifesto: loc(item.manifesto),
    about: loc(item.about, 8000),
    policiesDraft: item.policiesDraft !== false,
  };
}

export function parseSettings(value: unknown): Settings {
  const item = record(value);
  return {
    enquiryEmail: str(item.enquiryEmail, 180),
    instagramUrl: str(item.instagramUrl, 300),
    tiktokUrl: str(item.tiktokUrl, 300),
    showCollaborators: bool(item.showCollaborators),
    showWhatsapp: bool(item.showWhatsapp),
    whatsappNumber: str(item.whatsappNumber, 20).replace(/[^\d]/g, ""),
  };
}
