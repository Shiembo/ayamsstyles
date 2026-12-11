export type Locale = "en" | "fr";

export type Localized = {
  en: string;
  fr: string;
};

export const categories = [
  "civil",
  "white",
  "traditional",
  "reception",
  "couple",
  "editorial",
  "weekend",
] as const;

export type Category = (typeof categories)[number];

export type LookImage = {
  id: string;
  path: string;
  kind: "sketch" | "finished";
  sort: number;
  alt: Localized;
};

export type Credit = {
  id: string;
  role: Localized;
  name: string;
  url: string;
  sort: number;
};

export type Couple = {
  id: string;
  slug: string;
  sort: number;
  published: boolean;
  names: Localized;
};

export type Look = {
  id: string;
  slug: string;
  coupleId: string;
  category: Category;
  city: string;
  year: number | null;
  featured: boolean;
  published: boolean;
  sort: number;
  title: Localized;
  story: Localized;
  images: LookImage[];
  credits: Credit[];
};

export type Service = {
  id: string;
  sort: number;
  published: boolean;
  showPrice: boolean;
  title: Localized;
  body: Localized;
  price: Localized;
};

export type ProcessStep = {
  id: string;
  sort: number;
  title: Localized;
  body: Localized;
};

export type Question = {
  id: string;
  sort: number;
  published: boolean;
  question: Localized;
  answer: Localized;
};

export type Quote = {
  id: string;
  sort: number;
  published: boolean;
  quote: Localized;
  name: string;
  detail: Localized;
};

export type Collaborator = {
  id: string;
  sort: number;
  published: boolean;
  name: string;
  role: Localized;
  url: string;
};

export type PolicySection = {
  id: string;
  sort: number;
  title: Localized;
  body: Localized;
};

export type EmailStatus = "sent" | "partial" | "not_configured" | "failed";

export type Enquiry = {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  phone: string;
  weddingDate: string;
  city: string;
  need: string;
  message: string;
  locale: Locale;
  emailStatus: EmailStatus;
  emailError: string;
};

export type Settings = {
  enquiryEmail: string;
  instagramUrl: string;
  tiktokUrl: string;
  showCollaborators: boolean;
  showWhatsapp: boolean;
  whatsappNumber: string;
};

export type Story = {
  tagline: Localized;
  locations: Localized;
  manifesto: Localized;
  about: Localized;
  policiesDraft: boolean;
};

export type IllustrationImage = {
  id: string;
  path: string;
  sort: number;
  alt: Localized;
};

export type Illustrations = {
  published: boolean;
  eyebrow: Localized;
  body: Localized;
  images: IllustrationImage[];
};

export type Store = {
  settings: Settings;
  story: Story;
  illustrations: Illustrations;
  couples: Couple[];
  looks: Look[];
  services: Service[];
  process: ProcessStep[];
  questions: Question[];
  quotes: Quote[];
  collaborators: Collaborator[];
  policies: PolicySection[];
  enquiries: Enquiry[];
};

export function text(value: Localized, locale: Locale) {
  const chosen = value[locale]?.trim();
  return chosen || value.en;
}

export function bySort<T extends { sort: number }>(items: T[]) {
  return [...items].sort((a, b) => a.sort - b.sort || 0);
}
