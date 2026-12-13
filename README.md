# QISIR Amsterdam — Website, Menukaart, Contact & Beheer

Moderne, toegankelijke website voor **QISIR Amsterdam** (*"Delicious fresh salads / 100% Halal"*), gebouwd met **Vite + React + TypeScript + Tailwind CSS**, **Supabase** en **Cloudflare Workers (Static Assets + API)**.

## Overzicht van pagina's
- **`/` (Home / Over QISIR):** Volledig dynamisch uit `site_settings` (`id = 1`). Toont eigen `hero_image_url` en `about_image_url` (of een rustige typografische QISIR-kaart als er nog geen foto is geüpload), plus openingstijden, adres, telefoon en Instagram.
- **`/menu` (Menukaart):** Haalt alle gerechten live op uit Supabase (`dishes`), gegroepeerd per categorie met interactieve allergenenfilters, beschikbaarheid-toggle, QISIR-placeholder en allergenen-disclaimer.
- **`/contact` (Contact & Catering):** Dynamisch formulier opgebouwd uit `site_settings.contact_fields` (`text`, `email`, `tel`, `textarea`, `select`), anti-spam honeypot, directe opslag in `contact_messages` en e-mailnotificatie via Cloudflare Worker `POST /api/contact`.
- **`/admin` (Beheer — 4 mobielvriendelijke tabbladen):**
  1. **Gerechten:** Menukaart beheren, directe beschikbaarheidsschakelaar, foto-compressie (`dish-images`, max. 1200px, ~150 KB).
  2. **Teksten & Foto's:** Alle website-teksten, openingstijden-rijen en eigen `hero_image_url` / `about_image_url` uploaden met compressie (`site-images`, max. 1400px, ~200 KB).
  3. **Contact & Formulier:** Ontvangend e-mailadres in `private_settings`, contactteksten en een visuele **Formulier-bouwer** voor `contact_fields`.
  4. **Berichten:** Ingezonden berichten uit `contact_messages` lezen, als gelezen/ongelezen markeren of verwijderen.

## 1. Logo toevoegen
Plaats het officiële QISIR-logo als `public/logo.png`. Zolang `public/logo.png` ontbreekt, toont de website automatisch het QISIR-penseelstreek SVG-embleem.

## 2. Supabase instellen
1. Voer [`supabase/schema.sql`](./supabase/schema.sql) uit in de **Supabase SQL Editor**. Dit maakt de tabellen `dishes`, `site_settings`, `private_settings` en `contact_messages` aan, inclusief RLS-regels en de Storage buckets `dish-images` en `site-images`.
2. Maak onder **Authentication → Users** een beheerdersaccount aan (e-mail + wachtwoord) voor `/admin`.
3. Kopieer `.env.example` naar `.env` voor lokaal ontwikkelen.

## 3. Lokaal starten
```bash
npm install
npm run dev
```

## 4. Deployen op Cloudflare (Workers & Pages)
1. Koppel je GitHub-repository via **Workers & Pages → + Create application → From Git repository**.
2. Standaardinstellingen:
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy`
3. **Build variables** (nodig tijdens `npm run build` voor Vite):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. **Worker Runtime Secrets** (onder **Settings → Variables and Secrets** voor `POST /api/contact` e-mailnotificaties):
   - `SUPABASE_URL` (dezelfde URL als `VITE_SUPABASE_URL`)
   - `SUPABASE_SERVICE_ROLE_KEY` (uit Supabase → Project Settings → API, om `private_settings.contact_recipient_email` op te halen)
   - `RESEND_API_KEY` (optioneel: als deze ontbreekt, werkt het contactformulier gewoon door via Supabase-opslag en retourneert `/api/contact` status `200` met `emailSent: false`)
   - `CONTACT_FALLBACK_EMAIL` (optioneel terugval-adres als `private_settings` leeg is)
   - `RESEND_FROM_EMAIL` (optioneel afzenderadres bij Resend, standaard `QISIR Amsterdam <onboarding@resend.dev>`)
5. [`wrangler.jsonc`](./wrangler.jsonc) routeert `/api/*` naar [`worker/index.ts`](./worker/index.ts) en serveert alle frontend-routes (`/menu`, `/contact`, `/admin`) als SPA vanuit `./dist`.
