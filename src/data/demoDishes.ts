import type { Dish } from '../types/dish'

/**
 * Sample dishes shown ONLY when Supabase environment variables
 * (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY) are not configured yet,
 * so the site can be previewed cleanly before connecting the live database.
 */
export const DEMO_DISHES: Dish[] = [
  {
    id: 'demo-1',
    name: 'Signature QISIR Bulgursalade',
    description:
      'Onze huisgemaakte kisir van fijne bulgur met kruidige tomaten-paprikapasta, granaatappelpitjes, verse munt, bladpeterselie, komkommer en citroendressing.',
    category: 'Salades & Dips',
    price_cents: 950,
    allergens: ['Gluten'],
    image_url: '/images/hero-spread.jpg',
    is_available: true,
    sort_order: 1,
    created_at: '2026-01-10T09:00:00Z',
  },
  {
    id: 'demo-2',
    name: 'Mezze Trio & Verse Dips',
    description:
      'Romige hummus met olijfolie, kruidige muhammara van geroosterde paprika & walnoot en frisse yoghurt-komkommer cacik met dille. Geserveerd met warm platbrood.',
    category: 'Salades & Dips',
    price_cents: 1150,
    allergens: ['Gluten', 'Noten', 'Lactose', 'Sesam'],
    image_url: '/images/salades-dips.jpg',
    is_available: true,
    sort_order: 2,
    created_at: '2026-01-10T09:05:00Z',
  },
  {
    id: 'demo-3',
    name: 'Groene Kruiden Tabbouleh',
    description:
      'Licht en fris met veel fijngehakte peterselie, munt, lente-ui, tomaat en citroenolie. Volledig plantaardig en dagvers gesneden.',
    category: 'Salades & Dips',
    price_cents: 875,
    allergens: [],
    image_url: null,
    is_available: true,
    sort_order: 3,
    created_at: '2026-01-10T09:10:00Z',
  },
  {
    id: 'demo-4',
    name: 'Knapperige Börek met Spinazie & Feta',
    description:
      'Handgerold goudbruin filodeeg gevuld met verse bladspinazie en zachte witte kaas, afgetopt met witte en zwarte sesamzaadjes. Per 3 stuks.',
    category: 'Hartig & Broodjes',
    price_cents: 795,
    allergens: ['Gluten', 'Lactose', 'Ei', 'Sesam'],
    image_url: '/images/hartig-broodjes.jpg',
    is_available: true,
    sort_order: 1,
    created_at: '2026-01-10T09:15:00Z',
  },
  {
    id: 'demo-5',
    name: 'Broodje Gegrilde Aubergine & Kruidenfeta',
    description:
      'Luchtig ambachtelijk broodje met kruidige groene spread, gegrilde aubergine, verbrokkelde feta, rucola en een vleugje granaatappelmelasse.',
    category: 'Hartig & Broodjes',
    price_cents: 995,
    allergens: ['Gluten', 'Lactose'],
    image_url: '/images/hartig-broodjes.jpg',
    is_available: true,
    sort_order: 2,
    created_at: '2026-01-10T09:20:00Z',
  },
  {
    id: 'demo-6',
    name: 'Gekruide Kip-Avocado Wrap (Halal)',
    description:
      'Malse 100% halal gegrilde kippendij met romige avocado, knapperige ijsbergsla en huisgemaakte yoghurt-knoflooksaus.',
    category: 'Hartig & Broodjes',
    price_cents: 1050,
    allergens: ['Gluten', 'Lactose', 'Mosterd'],
    image_url: null,
    is_available: false,
    sort_order: 3,
    created_at: '2026-01-10T09:25:00Z',
  },
  {
    id: 'demo-7',
    name: 'Sinaasappel-Amandelcake met Pistache',
    description:
      'Smeuïge huisgemaakte cake met verse sinaasappelrasp, gebrande amandelen, een lichte citrusglazuur en grof gehakte pistachenootjes.',
    category: 'Zoet & Gebak',
    price_cents: 475,
    allergens: ['Noten', 'Ei'],
    image_url: '/images/zoet-gebak.jpg',
    is_available: true,
    sort_order: 1,
    created_at: '2026-01-10T09:30:00Z',
  },
  {
    id: 'demo-8',
    name: 'Huisgemaakte Pistache Baklava',
    description:
      'Krokante laagjes filodeeg rijkelijk gevuld met groene Antep-pistache en subtiel gezoet met lichte bloesemsiroop. Per 4 stukjes.',
    category: 'Zoet & Gebak',
    price_cents: 650,
    allergens: ['Gluten', 'Noten', 'Lactose'],
    image_url: '/images/zoet-gebak.jpg',
    is_available: true,
    sort_order: 2,
    created_at: '2026-01-10T09:35:00Z',
  },
  {
    id: 'demo-9',
    name: 'De QISIR Verwenbox (4–6 personen)',
    description:
      'Onze bekende, rijkgevulde cateringbox met signature QISIR-salade, drie huisgemaakte dips, gevulde wijnbladeren, mini-börek, verse vijgen, olijven, platbrood en pistache-zoetigheden.',
    category: 'Boxen & Catering',
    price_cents: 5950,
    allergens: ['Gluten', 'Noten', 'Lactose', 'Ei', 'Sesam'],
    image_url: '/images/verwenbox.jpg',
    is_available: true,
    sort_order: 1,
    created_at: '2026-01-10T09:40:00Z',
  },
  {
    id: 'demo-10',
    name: 'Lunchbox voor Kantoor & Events (vanaf 8 p.)',
    description:
      'Volledig verzorgde 100% halal lunchselectie op maat met verse saladebowls, belegde broodjes en huisgemaakt gebak. Prijs per persoon.',
    category: 'Boxen & Catering',
    price_cents: 1650,
    allergens: ['Gluten', 'Lactose', 'Sesam'],
    image_url: '/images/verwenbox.jpg',
    is_available: true,
    sort_order: 2,
    created_at: '2026-01-10T09:45:00Z',
  },
]
