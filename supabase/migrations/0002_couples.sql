create table if not exists public.couples (
  id text primary key,
  slug text not null unique,
  sort int not null default 0,
  published boolean not null default false,
  names_en text not null,
  names_fr text not null default '',
  created_at timestamptz not null default now()
);

alter table public.looks add column if not exists couple_id text references public.couples(id) on delete set null;

alter table public.couples enable row level security;

create policy "public read couples" on public.couples
  for select to anon
  using (published);
