-- ============================================================================
-- QISIR Amsterdam — Volledige Supabase Database & Storage Setup
-- Voer dit script uit in de Supabase SQL Editor (veilig om vaker uit te voeren).
-- ============================================================================

-- 1. Tabel: dishes (Menukaart)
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

create index if not exists idx_dishes_sort_created
  on public.dishes (sort_order asc, created_at asc);

alter table public.dishes enable row level security;

drop policy if exists "Menukaart is publiek leesbaar" on public.dishes;
create policy "Menukaart is publiek leesbaar"
  on public.dishes
  for select
  to anon, authenticated
  using (true);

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

-- 2. Tabel: site_settings (id = 1, publieke website-teksten, foto's & contactvelden)
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  hero_badge text not null default '100% Halal & Dagvers',
  hero_title text not null default 'Delicious fresh salads, met liefde bereid.',
  hero_subtitle text not null default 'Welkom bij QISIR Amsterdam. In onze kleinschalige keuken bereiden we dagelijks verse salades, huisgemaakte hartige hapjes, broodjes, zoet gebak en onze bekende Verwenbox — 100% halal en vol verse kruiden.',
  hero_cta_text text not null default 'Bekijk de menukaart',
  hero_image_url text,
  about_title text not null default 'Over QISIR Amsterdam',
  about_text text not null default E'Bij QISIR Amsterdam draait alles om verse kruiden, ambachtelijke recepten en gastvrijheid. Elke ochtend bereiden we onze salades, dips, hartige hapjes en gebak vers in eigen keuken.\n\nBinnenkort verwelkomen we je ook in onze nieuwe vestiging in Amsterdam om rustig te zitten voor lunch, thee en gebak — en gaat online vooruit bestellen live.',
  about_image_url text,
  address text not null default E'QISIR Amsterdam\nNieuwe vestiging — Amsterdam\nExact adres volgt binnenkort',
  opening_hours jsonb not null default '[
    {"day": "Woensdag – Zaterdag", "hours": "10:00 – 18:00"},
    {"day": "Zondag", "hours": "11:00 – 17:00"},
    {"day": "Maandag & Dinsdag", "hours": "Catering op aanvraag"}
  ]'::jsonb,
  phone text not null default '',
  instagram_url text not null default 'https://www.instagram.com/qisir_amsterdam/',
  contact_title text not null default 'Neem contact op',
  contact_subtitle text not null default 'Heb je een vraag over onze menukaart, een allergie, of wil je een Verwenbox of catering aanvragen? Stuur ons gerust een berichtje.',
  contact_success_message text not null default 'Bedankt voor je bericht! We hebben je aanvraag goed ontvangen en nemen zo snel mogelijk contact met je op.',
  contact_fields jsonb not null default '[
    {"id": "naam", "label": "Naam", "type": "text", "placeholder": "Jouw volledige naam", "required": true},
    {"id": "email", "label": "E-mailadres", "type": "email", "placeholder": "naam@voorbeeld.nl", "required": true},
    {"id": "telefoon", "label": "Telefoonnummer", "type": "tel", "placeholder": "06 12345678 (optioneel)", "required": false},
    {"id": "onderwerp", "label": "Waar gaat je bericht over?", "type": "select", "placeholder": "Kies een onderwerp", "required": true, "options": ["Algemene vraag", "Catering & Verwenbox", "Allergie of dieetwens", "Overig"]},
    {"id": "bericht", "label": "Bericht", "type": "textarea", "placeholder": "Vertel ons waar we je mee kunnen helpen...", "required": true}
  ]'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.site_settings (id)
values (1)
on conflict (id) do nothing;

alter table public.site_settings enable row level security;

drop policy if exists "Site instellingen zijn publiek leesbaar" on public.site_settings;
create policy "Site instellingen zijn publiek leesbaar"
  on public.site_settings
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Beheerders mogen site instellingen aanmaken" on public.site_settings;
create policy "Beheerders mogen site instellingen aanmaken"
  on public.site_settings
  for insert
  to authenticated
  with check (id = 1);

drop policy if exists "Beheerders mogen site instellingen bewerken" on public.site_settings;
create policy "Beheerders mogen site instellingen bewerken"
  on public.site_settings
  for update
  to authenticated
  using (id = 1)
  with check (id = 1);

-- 3. Tabel: private_settings (id = 1, alleen leesbaar voor ingelogde admins & service_role)
create table if not exists public.private_settings (
  id integer primary key default 1 check (id = 1),
  contact_recipient_email text not null default '',
  updated_at timestamptz not null default now()
);

insert into public.private_settings (id)
values (1)
on conflict (id) do nothing;

alter table public.private_settings enable row level security;

drop policy if exists "Alleen beheerders mogen private_settings lezen" on public.private_settings;
create policy "Alleen beheerders mogen private_settings lezen"
  on public.private_settings
  for select
  to authenticated
  using (true);

drop policy if exists "Alleen beheerders mogen private_settings aanmaken" on public.private_settings;
create policy "Alleen beheerders mogen private_settings aanmaken"
  on public.private_settings
  for insert
  to authenticated
  with check (id = 1);

drop policy if exists "Alleen beheerders mogen private_settings bewerken" on public.private_settings;
create policy "Alleen beheerders mogen private_settings bewerken"
  on public.private_settings
  for update
  to authenticated
  using (id = 1)
  with check (id = 1);

-- 4. Tabel: contact_messages (publieke INSERT, admin SELECT/UPDATE/DELETE)
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  form_data jsonb not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_contact_messages_created
  on public.contact_messages (created_at desc);

alter table public.contact_messages enable row level security;

drop policy if exists "Bezoekers mogen contactberichten insturen" on public.contact_messages;
create policy "Bezoekers mogen contactberichten insturen"
  on public.contact_messages
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Beheerders mogen contactberichten lezen" on public.contact_messages;
create policy "Beheerders mogen contactberichten lezen"
  on public.contact_messages
  for select
  to authenticated
  using (true);

drop policy if exists "Beheerders mogen contactberichten bijwerken" on public.contact_messages;
create policy "Beheerders mogen contactberichten bijwerken"
  on public.contact_messages
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Beheerders mogen contactberichten verwijderen" on public.contact_messages;
create policy "Beheerders mogen contactberichten verwijderen"
  on public.contact_messages
  for delete
  to authenticated
  using (true);

-- 5. Storage bucket: `dish-images`
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'dish-images',
  'dish-images',
  true,
  5242880,
  array['image/webp', 'image/jpeg', 'image/png']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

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

-- 6. Storage bucket: `site-images` (voor hero_image_url en about_image_url)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'site-images',
  'site-images',
  true,
  5242880,
  array['image/webp', 'image/jpeg', 'image/png']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Websitefotos zijn publiek zichtbaar" on storage.objects;
create policy "Websitefotos zijn publiek zichtbaar"
  on storage.objects
  for select
  to public
  using (bucket_id = 'site-images');

drop policy if exists "Beheerders mogen websitefotos uploaden" on storage.objects;
create policy "Beheerders mogen websitefotos uploaden"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'site-images');

drop policy if exists "Beheerders mogen websitefotos bijwerken" on storage.objects;
create policy "Beheerders mogen websitefotos bijwerken"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'site-images');

drop policy if exists "Beheerders mogen websitefotos verwijderen" on storage.objects;
create policy "Beheerders mogen websitefotos verwijderen"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'site-images');
