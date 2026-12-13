-- ============================================================================
-- QISIR Amsterdam — CMS Uitbreiding (Logo, Favicon, Kleuren, Aankondigingsbalk,
-- Menukaart-teksten, Footer, WhatsApp & Categorie-omschrijvingen)
-- Voer dit korte script eenmalig uit in Supabase -> SQL Editor -> Run.
-- Veilig om uit te voeren op een bestaande database (wist geen gegevens).
-- ============================================================================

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
  add column if not exists category_descriptions jsonb not null default '{
    "Salades & Dips": "Dagverse bulgursalades, kruidensalades en huisgemaakte mezze-dips.",
    "Hartig & Broodjes": "Knapperige börek, hartige hapjes en vers belegde broodjes.",
    "Zoet & Gebak": "Huisgemaakt gebak, pistache-lekkernijen en taartjes voor bij koffie of thee.",
    "Boxen & Catering": "Onze bekende Verwenbox en verzorgde 100% halal lunches om te delen."
  }'::jsonb,
  add column if not exists menu_eyebrow text not null default 'Dagvers bereid in Amsterdam',
  add column if not exists menu_title text not null default 'Onze Menukaart',
  add column if not exists menu_subtitle text not null default 'Ontdek onze verse salades & dips, hartige hapjes, broodjes, huisgemaakt gebak en cateringboxen. Gebruik de filters om eenvoudig rekening te houden met allergenen.',
  add column if not exists menu_disclaimer_title text not null default 'Allergenen & bereiding in onze keuken',
  add column if not exists menu_disclaimer_text text not null default 'Bij QISIR Amsterdam werken we met veel zorg en aandacht aan al onze verse gerechten. Omdat alle salades, dips, broodjes en gebak in dezelfde kleinschalige keuken worden bereid, kunnen sporen van allergenen en kruisbesmetting helaas nooit 100% worden uitgesloten. Heb je een ernstige voedselallergie of dieetwens? Neem gerust vooraf contact met ons op, dan denken we graag met je mee.',
  add column if not exists public_email text not null default '',
  add column if not exists whatsapp_url text not null default '',
  add column if not exists footer_text text not null default 'Kleinschalig café en cateringkeuken in Amsterdam voor dagverse salades, dips, hartige broodjes, gebak en de bekende Verwenbox.';

-- Sta ook SVG-logo's toe in de bestaande `site-images` bucket
update storage.buckets
set allowed_mime_types = array['image/webp', 'image/jpeg', 'image/png', 'image/svg+xml']
where id = 'site-images';
