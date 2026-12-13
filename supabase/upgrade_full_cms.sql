-- ============================================================================
-- QISIR Amsterdam — Volledige CMS Upgrade (veilig voor bestaande databases)
-- Voer dit script eenmalig uit in Supabase -> SQL Editor -> New query -> Run.
-- Bestaande gerechten, instellingen en berichten blijven volledig behouden!
-- ============================================================================

-- 1. Extra CMS-kolommen op `site_settings` (incl. logo, kleuren, balk, aanpasbare highlight-blokken)
alter table public.site_settings
  add column if not exists site_name text not null default 'QISIR Amsterdam',
  add column if not exists tagline text not null default 'Delicious fresh salads',
  add column if not exists logo_url text,
  add column if not exists favicon_url text,
  add column if not exists primary_color text not null default '#259B8A',
  add column if not exists secondary_color text not null default '#BFC849',
  add column if not exists announcement_enabled boolean not null default false,
  add column if not exists announcement_text text not null default '',
  add column if not exists announcement_link text not null default '',
  add column if not exists announcement_link_label text not null default '',
  add column if not exists hero_eyebrow text not null default 'Amsterdam · Café & Cateringkeuken',
  add column if not exists hero_badge_subtitle text not null default 'Elke ochtend vers bereid in Amsterdam',
  add column if not exists about_eyebrow text not null default 'Onze keuken',
  add column if not exists highlights_eyebrow text not null default 'Ons assortiment',
  add column if not exists highlight_blocks jsonb not null default '[
    {"title": "Salades & Dips", "description": "Dagverse bulgursalades, kruidensalades en huisgemaakte mezze-dips.", "link": "/menu?categorie=Salades%20%26%20Dips"},
    {"title": "Hartig & Broodjes", "description": "Knapperige börek, hartige hapjes en vers belegde broodjes.", "link": "/menu?categorie=Hartig%20%26%20Broodjes"},
    {"title": "Zoet & Gebak", "description": "Huisgemaakt gebak, pistache-lekkernijen en taartjes voor bij koffie of thee.", "link": "/menu?categorie=Zoet%20%26%20Gebak"},
    {"title": "Boxen & Catering", "description": "Onze bekende Verwenbox en verzorgde 100% halal lunches om te delen.", "link": "/menu?categorie=Boxen%20%26%20Catering"}
  ]'::jsonb,
  add column if not exists menu_eyebrow text not null default 'Dagvers bereid in Amsterdam',
  add column if not exists menu_title text not null default 'Onze Menukaart',
  add column if not exists menu_subtitle text not null default 'Ontdek onze verse salades & dips, hartige hapjes, broodjes, huisgemaakt gebak en cateringboxen. Gebruik de filters om eenvoudig rekening te houden met allergenen.',
  add column if not exists menu_disclaimer_title text not null default 'Allergenen & bereiding in onze keuken',
  add column if not exists menu_disclaimer_text text not null default 'Bij QISIR Amsterdam werken we met veel zorg en aandacht aan al onze verse gerechten. Omdat alle salades, dips, broodjes en gebak in dezelfde kleinschalige keuken worden bereid, kunnen sporen van allergenen en kruisbesmetting helaas nooit 100% worden uitgesloten. Heb je een ernstige voedselallergie of dieetwens? Neem gerust vooraf contact met ons op, dan denken we graag met je mee.',
  add column if not exists whatsapp_url text not null default '',
  add column if not exists footer_text text not null default 'Kleinschalig café en cateringkeuken in Amsterdam voor dagverse salades, dips, hartige broodjes, gebak en de bekende Verwenbox.',
  add column if not exists is_coming_soon boolean not null default true,
  add column if not exists coming_soon_tagline text not null default 'delicious fresh salads · 100% halal',
  add column if not exists coming_soon_location_label text not null default 'location:',
  add column if not exists coming_soon_location_text text not null default 'amsterdam — opening soon',
  add column if not exists coming_soon_box_text text not null default 'the best of traditional and modern kitchen in Amsterdam',
  add column if not exists public_email text not null default 'info@qisir.nl';

alter table public.site_settings
  alter column public_email set default 'info@qisir.nl';

update public.site_settings
set public_email = 'info@qisir.nl'
where id = 1 and coalesce(trim(public_email), '') = '';

-- 2. Sta ook SVG-logo's toe in `site-images` bucket
update storage.buckets
set allowed_mime_types = array['image/webp', 'image/jpeg', 'image/png', 'image/svg+xml']
where id = 'site-images';

-- 3. Nieuwe tabel: `pages` (eigen extra pagina's zoals /over-ons, /catering, enz.)
create table if not exists public.pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text,
  content text not null default '',
  image_url text,
  cta_label text,
  cta_link text,
  is_published boolean not null default true,
  show_in_nav boolean not null default true,
  show_in_footer boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_pages_sort_created
  on public.pages (sort_order asc, created_at asc);

alter table public.pages enable row level security;

drop policy if exists "Gepubliceerde paginas zijn publiek leesbaar" on public.pages;
create policy "Gepubliceerde paginas zijn publiek leesbaar"
  on public.pages
  for select
  to anon
  using (is_published = true);

drop policy if exists "Beheerders mogen alle paginas lezen" on public.pages;
create policy "Beheerders mogen alle paginas lezen"
  on public.pages
  for select
  to authenticated
  using (true);

drop policy if exists "Beheerders mogen paginas aanmaken" on public.pages;
create policy "Beheerders mogen paginas aanmaken"
  on public.pages
  for insert
  to authenticated
  with check (true);

drop policy if exists "Beheerders mogen paginas bewerken" on public.pages;
create policy "Beheerders mogen paginas bewerken"
  on public.pages
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Beheerders mogen paginas verwijderen" on public.pages;
create policy "Beheerders mogen paginas verwijderen"
  on public.pages
  for delete
  to authenticated
  using (true);
