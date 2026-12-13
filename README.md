# QISIR Amsterdam — Website & Menukaart Beheer

Moderne, toegankelijke website voor **QISIR Amsterdam** (*"Delicious fresh salads / 100% Halal"*), gebouwd met **Vite + React + TypeScript + Tailwind CSS** en **Supabase** als backend, volledig klaar voor deployment op **Cloudflare Pages**.

## Overzicht van pagina's
- **`/` (Home / Over QISIR):** Editorial hero met `"100% Halal & Dagvers"`-badge, aankondiging van de nieuwe vestiging in Amsterdam en online vooruit bestellen, visueel sfeerblok (*Salades & Dips*, *Hartig & Broodjes*, *Zoet & Gebak*, *De Verwenbox*) en praktische info.
- **`/menu` (Menukaart):** Haalt alle gerechten live op uit Supabase (`dishes`, gesorteerd op `sort_order` en `created_at`), gegroepeerd per categorie met interactieve allergenenfilters, beschikbaarheid-toggle, rustige QISIR-placeholder voor gerechten zonder foto en allergenen-disclaimer.
- **`/admin` (Beheer):** Beveiligd met Supabase Auth (e-mail + wachtwoord), ontworpen voor mobiel en tablet. Directe beschikbaarheidsschakelaar, toevoegen/bewerken/verwijderen, vaste + vrije categorieën, alle 11 standaard allergenen en client-side HTML Canvas beeldcompressie (max. 1200px, WebP/JPEG ~150 KB) naar Storage bucket `dish-images` inclusief automatisch opschonen van oude foto's.

## 1. Logo toevoegen
Plaats het officiële QISIR-logo als `public/logo.png`. Zolang `public/logo.png` nog niet aanwezig is, toont de website automatisch een verzorgde QISIR-fallback in de huisstijlkleuren (`#259B8A` → `#BFC849`).

## 2. Supabase instellen
1. Open je Supabase-project en voer het script [`supabase/schema.sql`](./supabase/schema.sql) uit in de **SQL Editor**. Dit maakt de tabel `dishes`, de RLS-beveiligingsregels en de publieke Storage bucket `dish-images` aan.
2. Maak onder **Authentication → Users** een beheerdersaccount aan (e-mail + wachtwoord) voor `/admin`.
3. Kopieer `.env.example` naar `.env` en vul jouw projectgegevens in:
   ```env
   VITE_SUPABASE_URL=https://jouw-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=jouw-supabase-anon-public-key
   ```

## 3. Lokaal starten
```bash
npm install
npm run dev
```

## 4. Deployen op Cloudflare Pages
1. Koppel je Git-repository in **Cloudflare Pages**.
2. Gebruik deze build-instellingen:
   - **Framework preset:** Vite
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
3. Voeg onder **Settings → Environment variables** zowel `VITE_SUPABASE_URL` als `VITE_SUPABASE_ANON_KEY` toe.
4. Het bestand `public/_redirects` (`/* /index.html 200`) zorgt automatisch dat directe bezoeken aan `/menu` en `/admin` altijd goed laden.
