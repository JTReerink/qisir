-- ============================================================================
-- QISIR Amsterdam — Supabase Database & Storage Setup
-- Voer dit script eenmalig uit in de Supabase SQL Editor.
-- ============================================================================

-- 1. Tabel: dishes
create table if not exists public.dishes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  category text not null default 'Salades & Dips',
  price_cents integer not null check (price_cents >= 0),
  allergens text[] not null default '{}',
  image_url text,
  is_available boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- Index voor snelle sortering op de menukaart
create index if not exists idx_dishes_sort_created
  on public.dishes (sort_order asc, created_at asc);

-- 2. Row Level Security (RLS) voor `dishes`
alter table public.dishes enable row level security;

-- Iedereen (publieke bezoekers) mag de menukaart lezen
drop policy if exists "Menukaart is publiek leesbaar" on public.dishes;
create policy "Menukaart is publiek leesbaar"
  on public.dishes
  for select
  to anon, authenticated
  using (true);

-- Alleen ingelogde beheerders (Supabase Auth) mogen gerechten aanmaken, wijzigen en verwijderen
drop policy if exists "Ingelogde beheerders mogen gerechten toevoegen" on public.dishes;
create policy "Ingelogde beheerders mogen gerechten toevoegen"
  on public.dishes
  for insert
  to authenticated
  with check (true);

drop policy if exists "Ingelogde beheerders mogen gerechten bewerken" on public.dishes;
create policy "Ingelogde beheerders mogen gerechten bewerken"
  on public.dishes
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Ingelogde beheerders mogen gerechten verwijderen" on public.dishes;
create policy "Ingelogde beheerders mogen gerechten verwijderen"
  on public.dishes
  for delete
  to authenticated
  using (true);

-- 3. Storage bucket: `dish-images` (publiek leesbaar, upload/delete voor ingelogde admins)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'dish-images',
  'dish-images',
  true,
  5242880, -- 5 MB limiet (client comprimeert al naar ~150 KB)
  array['image/webp', 'image/jpeg', 'image/png']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Storage policies voor `dish-images`
drop policy if exists "Gerechtfotos zijn publiek zichtbaar" on storage.objects;
create policy "Gerechtfotos zijn publiek zichtbaar"
  on storage.objects
  for select
  to public
  using (bucket_id = 'dish-images');

drop policy if exists "Beheerders mogen gerechtfotos uploaden" on storage.objects;
create policy "Beheerders mogen gerechtfotos uploaden"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'dish-images');

drop policy if exists "Beheerders mogen gerechtfotos bijwerken" on storage.objects;
create policy "Beheerders mogen gerechtfotos bijwerken"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'dish-images');

drop policy if exists "Beheerders mogen gerechtfotos verwijderen" on storage.objects;
create policy "Beheerders mogen gerechtfotos verwijderen"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'dish-images');
