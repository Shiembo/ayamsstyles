create extension if not exists pgcrypto;

create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  enquiry_email text not null default 'hello@ayamsstyles.com',
  instagram_url text not null default 'https://www.instagram.com/ayamsstyles/',
  tiktok_url text not null default '',
  show_collaborators boolean not null default false,
  show_whatsapp boolean not null default false,
  whatsapp_number text not null default '',
  tagline_en text not null default '',
  tagline_fr text not null default '',
  locations_en text not null default '',
  locations_fr text not null default '',
  manifesto_en text not null default '',
  manifesto_fr text not null default '',
  about_en text not null default '',
  about_fr text not null default '',
  policies_draft boolean not null default true
);

create table if not exists public.policy_sections (
  id text primary key,
  sort int not null default 0,
  title_en text not null,
  title_fr text not null,
  body_en text not null,
  body_fr text not null
);

create table if not exists public.looks (
  id text primary key,
  slug text not null unique,
  category text not null,
  city text not null default '',
  year int,
  featured boolean not null default false,
  published boolean not null default false,
  sort int not null default 0,
  title_en text not null,
  title_fr text not null,
  story_en text not null default '',
  story_fr text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.look_images (
  id text primary key,
  look_id text not null references public.looks(id) on delete cascade,
  path text not null,
  kind text not null check (kind in ('sketch', 'finished')),
  sort int not null default 0,
  alt_en text not null default '',
  alt_fr text not null default ''
);

create table if not exists public.look_credits (
  id text primary key,
  look_id text not null references public.looks(id) on delete cascade,
  role_en text not null,
  role_fr text not null,
  name text not null,
  url text not null default '',
  sort int not null default 0
);

create table if not exists public.services (
  id text primary key,
  sort int not null default 0,
  published boolean not null default true,
  show_price boolean not null default false,
  title_en text not null,
  title_fr text not null,
  body_en text not null,
  body_fr text not null,
  price_en text not null default '',
  price_fr text not null default ''
);

create table if not exists public.process_steps (
  id text primary key,
  sort int not null default 0,
  title_en text not null,
  title_fr text not null,
  body_en text not null,
  body_fr text not null
);

create table if not exists public.questions (
  id text primary key,
  sort int not null default 0,
  published boolean not null default true,
  question_en text not null,
  question_fr text not null,
  answer_en text not null,
  answer_fr text not null
);

create table if not exists public.quotes (
  id text primary key,
  sort int not null default 0,
  published boolean not null default true,
  quote_en text not null,
  quote_fr text not null,
  name text not null,
  detail_en text not null default '',
  detail_fr text not null default ''
);

create table if not exists public.collaborators (
  id text primary key,
  sort int not null default 0,
  published boolean not null default true,
  name text not null,
  role_en text not null,
  role_fr text not null,
  url text not null default ''
);

create table if not exists public.enquiries (
  id text primary key,
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  phone text not null default '',
  wedding_date text not null default '',
  city text not null default '',
  need text not null default '',
  message text not null,
  locale text not null default 'en',
  email_status text not null default 'saved',
  email_error text not null default ''
);

alter table public.site_settings enable row level security;
alter table public.policy_sections enable row level security;
alter table public.looks enable row level security;
alter table public.look_images enable row level security;
alter table public.look_credits enable row level security;
alter table public.services enable row level security;
alter table public.process_steps enable row level security;
alter table public.questions enable row level security;
alter table public.quotes enable row level security;
alter table public.collaborators enable row level security;
alter table public.enquiries enable row level security;

create policy "public read settings" on public.site_settings for select to anon using (true);
create policy "public read policies" on public.policy_sections for select to anon using (true);
create policy "public read services" on public.services for select to anon using (published);
create policy "public read process" on public.process_steps for select to anon using (true);
create policy "public read questions" on public.questions for select to anon using (published);
create policy "public read quotes" on public.quotes for select to anon using (published);
create policy "public read collaborators" on public.collaborators for select to anon using (published);
create policy "public read looks" on public.looks for select to anon using (published);
create policy "public read images" on public.look_images for select to anon using (
  exists (select 1 from public.looks where looks.id = look_images.look_id and looks.published)
);
create policy "public read credits" on public.look_credits for select to anon using (
  exists (select 1 from public.looks where looks.id = look_credits.look_id and looks.published)
);

insert into storage.buckets (id, name, public)
values ('looks', 'looks', true)
on conflict (id) do nothing;

create policy "public read look files" on storage.objects for select to anon
using (bucket_id = 'looks');
