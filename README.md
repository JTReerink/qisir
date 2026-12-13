# QISIR Amsterdam — Website, Menukaart, Contact & Beheer

Moderne, toegankelijke website voor **QISIR Amsterdam** (*"Delicious fresh salads / 100% Halal"*), gebouwd met **Vite + React + TypeScript + Tailwind CSS**, **Supabase** en **Cloudflare Workers (Static Assets + API)**.

## Overzicht van pagina's
- **`/` (Home / Over QISIR):** Volledig dynamisch uit `site_settings` (`id = 1`). Toont eigen `hero_image_url` en `about_image_url` (of een rustige typografische QISIR-kaart als er nog geen foto is geüpload), plus openingstijden, adres, telefoon en Instagram.
- **`/menu` (Menukaart):** Haalt alle gerechten live op uit Supabase (`dishes`), gegroepeerd per categorie met interactieve allergenenfilters, beschikbaarheid-toggle, QISIR-placeholder en allergenen-disclaimer.
- **`/contact` (Contact & Catering):** Dynamisch formulier opgebouwd uit `site_settings.contact_fields` (`text`, `email`, `tel`, `textarea`, `select`), anti-spam honeypot, directe opslag in `contact_messages` en e-mailnotificatie via Cloudflare Worker `POST /api/contact`.
- **`/admin` (Volledig klant-CMS — 5 mobielvriendelijke tabbladen):**
  1. **Gerechten:** Menukaart beheren, directe beschikbaarheidsschakelaar, prijzen, allergenen en foto-compressie (`dish-images`, max. 1200px, ~150 KB).
  2. **Huisstijl & Logo:** Eigen logo uploaden (PNG/WebP/SVG met transparantie), browser-icoon (favicon), bedrijfsnaam, slogan, tijdelijke aankondigingsbalk bovenaan de site en huisstijlkleuren (met herstelknop).
  3. **Pagina's & Teksten:** Alle teksten en eigen foto's van Home (hero, Over ons, 4 categorie-omschrijvingen), Menukaart (titel, intro, allergenen-disclaimer) en Praktische info (adres, openingstijden, telefoon, publiek e-mailadres, WhatsApp, Instagram, footer).
  4. **Contact & Formulier:** Privé ontvangst-e-mailadres (`private_settings`), contactteksten en de visuele **Formulier-bouwer**.
  5. **Berichten:** Ingezonden berichten uit `contact_messages` lezen, als gelezen/ongelezen markeren of verwijderen.

## 1. Logo instellen
Je klant kan het logo direct zelf uploaden in **`/admin` → Huisstijl & Logo** (PNG, WebP of SVG met transparante achtergrond). Zolang er geen logo is geüpload, toont de site automatisch het QISIR-embleem.

## 2. Supabase instellen
1. Voor een nieuwe database: voer [`supabase/schema.sql`](./supabase/schema.sql) uit in de **Supabase SQL Editor**.
2. Heb je al een bestaande `site_settings`-tabel? Voer dan eenmalig [`supabase/upgrade_full_cms.sql`](./supabase/upgrade_full_cms.sql) uit in de **Supabase SQL Editor** (veilig, wist geen gegevens) om kolommen zoals `logo_url`, `favicon_url`, aankondigingsbalk, kleuren en menukaart-teksten toe te voegen.
3. Maak onder **Authentication → Users** een beheerdersaccount aan (e-mail + wachtwoord) voor `/admin`.
4. Kopieer `.env.example` naar `.env` voor lokaal ontwikkelen.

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
