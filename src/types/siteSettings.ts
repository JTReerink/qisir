export interface OpeningHoursRow {
  day: string
  hours: string
}

export interface HighlightBlock {
  title: string
  description: string
  link: string
}

export type ContactFieldType = 'text' | 'email' | 'tel' | 'textarea' | 'select'

export interface ContactField {
  id: string
  label: string
  type: ContactFieldType
  placeholder?: string
  required?: boolean
  options?: string[]
}

export interface CustomPage {
  id: string
  slug: string
  title: string
  subtitle: string | null
  content: string
  image_url: string | null
  cta_label: string | null
  cta_link: string | null
  is_published: boolean
  show_in_nav: boolean
  show_in_footer: boolean
  sort_order: number
  created_at: string
}

export interface SiteSettings {
  id: number
  // Brand & Huisstijl
  site_name: string
  tagline: string
  logo_url: string | null
  favicon_url: string | null
  primary_color: string
  secondary_color: string
  // Optional Top Announcement Banner
  announcement_enabled: boolean
  announcement_text: string
  announcement_link: string
  announcement_link_label: string
  // Tijdelijke startpagina (Coming Soon)
  is_coming_soon: boolean
  coming_soon_tagline: string
  coming_soon_location_label: string
  coming_soon_location_text: string
  coming_soon_box_text: string
  public_email: string
  // Home — Hero
  hero_eyebrow: string
  hero_badge: string
  hero_badge_subtitle: string
  hero_title: string
  hero_subtitle: string
  hero_cta_text: string
  hero_image_url: string | null
  // Home — Over ons & Aanpasbare Highlight-blokken
  about_eyebrow: string
  about_title: string
  about_text: string
  about_image_url: string | null
  highlights_eyebrow: string
  highlight_blocks: HighlightBlock[]
  // Menu Page Copy
  menu_eyebrow: string
  menu_title: string
  menu_subtitle: string
  menu_disclaimer_title: string
  menu_disclaimer_text: string
  // Practical Info & Footer
  address: string
  opening_hours: OpeningHoursRow[]
  phone: string
  whatsapp_url: string
  instagram_url: string
  footer_text: string
  // Contact Page Copy & Dynamic Form
  contact_title: string
  contact_subtitle: string
  contact_success_message: string
  contact_fields: ContactField[]
}

export interface PrivateSettings {
  id: number
  contact_recipient_email: string
}

export interface ContactMessage {
  id: string
  form_data: Record<string, unknown>
  is_read: boolean
  created_at: string
}

export const DEFAULT_PRIMARY_COLOR = '#259B8A'
export const DEFAULT_SECONDARY_COLOR = '#BFC849'

export const RESERVED_PAGE_SLUGS = new Set([
  'menu',
  'contact',
  'admin',
  'api',
  'login',
  'assets',
])

export const DEFAULT_HIGHLIGHT_BLOCKS: HighlightBlock[] = [
  {
    title: 'Salades & Dips',
    description:
      'Dagverse bulgursalades, kruidensalades en huisgemaakte mezze-dips.',
    link: '/menu?categorie=Salades%20%26%20Dips',
  },
  {
    title: 'Hartig & Broodjes',
    description:
      'Knapperige börek, hartige hapjes en vers belegde broodjes.',
    link: '/menu?categorie=Hartig%20%26%20Broodjes',
  },
  {
    title: 'Zoet & Gebak',
    description:
      'Huisgemaakt gebak, pistache-lekkernijen en taartjes voor bij koffie of thee.',
    link: '/menu?categorie=Zoet%20%26%20Gebak',
  },
  {
    title: 'Boxen & Catering',
    description:
      'Onze bekende Verwenbox en verzorgde 100% halal lunches om te delen.',
    link: '/menu?categorie=Boxen%20%26%20Catering',
  },
]

export const DEFAULT_CONTACT_FIELDS: ContactField[] = [
  {
    id: 'naam',
    label: 'Naam',
    type: 'text',
    placeholder: 'Jouw volledige naam',
    required: true,
  },
  {
    id: 'email',
    label: 'E-mailadres',
    type: 'email',
    placeholder: 'naam@voorbeeld.nl',
    required: true,
  },
  {
    id: 'telefoon',
    label: 'Telefoonnummer',
    type: 'tel',
    placeholder: '06 12345678 (optioneel)',
    required: false,
  },
  {
    id: 'onderwerp',
    label: 'Waar gaat je bericht over?',
    type: 'select',
    placeholder: 'Kies een onderwerp',
    required: true,
    options: [
      'Algemene vraag',
      'Catering & Verwenbox',
      'Allergie of dieetwens',
      'Overig',
    ],
  },
  {
    id: 'bericht',
    label: 'Bericht',
    type: 'textarea',
    placeholder:
      'Vertel ons waar we je mee kunnen helpen (bijv. datum, aantal personen of wensen)...',
    required: true,
  },
]

export const DEFAULT_OPENING_HOURS: OpeningHoursRow[] = [
  { day: 'Woensdag – Zaterdag', hours: '10:00 – 18:00' },
  { day: 'Zondag', hours: '11:00 – 17:00' },
  { day: 'Maandag & Dinsdag', hours: 'Catering op aanvraag' },
]

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 1,
  site_name: 'QISIR Amsterdam',
  tagline: 'Delicious fresh salads',
  logo_url: null,
  favicon_url: null,
  primary_color: DEFAULT_PRIMARY_COLOR,
  secondary_color: DEFAULT_SECONDARY_COLOR,
  announcement_enabled: false,
  announcement_text: '',
  announcement_link: '',
  announcement_link_label: '',
  is_coming_soon: true,
  coming_soon_tagline: 'delicious fresh salads · 100% halal',
  coming_soon_location_label: 'location:',
  coming_soon_location_text: 'amsterdam — opening soon',
  coming_soon_box_text:
    'the best of traditional and modern kitchen in Amsterdam',
  public_email: 'info@qisir.nl',
  hero_eyebrow: 'Amsterdam · Café & Cateringkeuken',
  hero_badge: '100% Halal & Dagvers',
  hero_badge_subtitle: 'Elke ochtend vers bereid in Amsterdam',
  hero_title: 'Delicious fresh salads, met liefde bereid.',
  hero_subtitle:
    'Welkom bij QISIR Amsterdam. In onze kleinschalige keuken bereiden we dagelijks verse salades, huisgemaakte hartige hapjes, broodjes, zoet gebak en onze bekende Verwenbox — 100% halal en vol verse kruiden.',
  hero_cta_text: 'Bekijk de menukaart',
  hero_image_url: null,
  about_eyebrow: 'Onze keuken',
  about_title: 'Over QISIR Amsterdam',
  about_text:
    'Bij QISIR Amsterdam draait alles om verse kruiden, ambachtelijke recepten en gastvrijheid. Elke ochtend bereiden we onze salades, dips, hartige hapjes en gebak vers in eigen keuken.\n\nBinnenkort verwelkomen we je ook in onze nieuwe vestiging in Amsterdam om rustig te zitten voor lunch, thee en gebak — en gaat online vooruit bestellen live.',
  about_image_url: null,
  highlights_eyebrow: 'Ons assortiment',
  highlight_blocks: DEFAULT_HIGHLIGHT_BLOCKS,
  menu_eyebrow: 'Dagvers bereid in Amsterdam',
  menu_title: 'Onze Menukaart',
  menu_subtitle:
    'Ontdek onze verse salades & dips, hartige hapjes, broodjes, huisgemaakt gebak en cateringboxen. Gebruik de filters om eenvoudig rekening te houden met allergenen.',
  menu_disclaimer_title: 'Allergenen & bereiding in onze keuken',
  menu_disclaimer_text:
    'Bij QISIR Amsterdam werken we met veel zorg en aandacht aan al onze verse gerechten. Omdat alle salades, dips, broodjes en gebak in dezelfde kleinschalige keuken worden bereid, kunnen sporen van allergenen en kruisbesmetting helaas nooit 100% worden uitgesloten. Heb je een ernstige voedselallergie of dieetwens? Neem gerust vooraf contact met ons op, dan denken we graag met je mee.',
  address:
    'QISIR Amsterdam\nNieuwe vestiging — Amsterdam\nExact adres volgt binnenkort',
  opening_hours: DEFAULT_OPENING_HOURS,
  phone: '',
  whatsapp_url: '',
  instagram_url: 'https://www.instagram.com/qisir_amsterdam/',
  footer_text:
    'Kleinschalig café en cateringkeuken in Amsterdam voor dagverse salades, dips, hartige broodjes, gebak en de bekende Verwenbox.',
  contact_title: 'Neem contact op',
  contact_subtitle:
    'Heb je een vraag over onze menukaart, een allergie, of wil je een Verwenbox of catering aanvragen? Stuur ons gerust een berichtje.',
  contact_success_message:
    'Bedankt voor je bericht! We hebben je aanvraag goed ontvangen en nemen zo snel mogelijk contact met je op.',
  contact_fields: DEFAULT_CONTACT_FIELDS,
}

const VALID_FIELD_TYPES: readonly ContactFieldType[] = [
  'text',
  'email',
  'tel',
  'textarea',
  'select',
]

function isHexColor(val: unknown): val is string {
  return typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val.trim())
}

export function slugifyPageTitle(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 60)
}

export function normalizeOpeningHours(raw: unknown): OpeningHoursRow[] {
  if (!raw) return DEFAULT_OPENING_HOURS

  let parsed: unknown = raw
  if (typeof raw === 'string') {
    const trimmed = raw.trim()
    if (!trimmed) return []
    try {
      parsed = JSON.parse(trimmed)
    } catch {
      return trimmed
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const idx = line.indexOf(':')
          if (idx > 0) {
            return {
              day: line.slice(0, idx).trim(),
              hours: line.slice(idx + 1).trim(),
            }
          }
          return { day: line, hours: '' }
        })
    }
  }

  if (!Array.isArray(parsed)) return DEFAULT_OPENING_HOURS

  return parsed
    .map((entry) => {
      if (typeof entry === 'string') {
        return { day: entry.trim(), hours: '' }
      }
      if (entry && typeof entry === 'object') {
        const obj = entry as Record<string, unknown>
        const day = String(obj.day ?? obj.days ?? obj.label ?? '').trim()
        const hours = String(obj.hours ?? obj.time ?? obj.value ?? '').trim()
        return { day, hours }
      }
      return null
    })
    .filter((row): row is OpeningHoursRow =>
      Boolean(row && (row.day || row.hours))
    )
}

export function normalizeHighlightBlocks(
  rawBlocks: unknown,
  legacyCategoryDescriptions?: unknown
): HighlightBlock[] {
  if (rawBlocks !== undefined && rawBlocks !== null) {
    let parsed: unknown = rawBlocks
    if (typeof rawBlocks === 'string') {
      try {
        parsed = JSON.parse(rawBlocks)
      } catch {
        parsed = null
      }
    }

    if (Array.isArray(parsed)) {
      return parsed
        .map((item): HighlightBlock | null => {
          if (!item || typeof item !== 'object') return null
          const obj = item as Record<string, unknown>
          const title = String(obj.title ?? '').trim()
          const description = String(obj.description ?? '').trim()
          const link = String(obj.link ?? '').trim()
          if (!title && !description) return null
          return { title, description, link }
        })
        .filter((b): b is HighlightBlock => b !== null)
    }
  }

  // Fallback smoothly to legacy category_descriptions map if present
  if (
    legacyCategoryDescriptions &&
    typeof legacyCategoryDescriptions === 'object' &&
    !Array.isArray(legacyCategoryDescriptions)
  ) {
    const legacyMap = legacyCategoryDescriptions as Record<string, unknown>
    return DEFAULT_HIGHLIGHT_BLOCKS.map((block) => ({
      ...block,
      description:
        typeof legacyMap[block.title] === 'string' &&
        (legacyMap[block.title] as string).trim()
          ? (legacyMap[block.title] as string).trim()
          : block.description,
    }))
  }

  return DEFAULT_HIGHLIGHT_BLOCKS
}

export function normalizeContactFields(raw: unknown): ContactField[] {
  if (!raw) return DEFAULT_CONTACT_FIELDS

  let parsed: unknown = raw
  if (typeof raw === 'string') {
    try {
      parsed = JSON.parse(raw)
    } catch {
      return DEFAULT_CONTACT_FIELDS
    }
  }

  if (!Array.isArray(parsed)) return DEFAULT_CONTACT_FIELDS

  return parsed
    .map((item, index): ContactField | null => {
      if (!item || typeof item !== 'object') return null
      const obj = item as Record<string, unknown>
      const rawType = String(obj.type ?? 'text').toLowerCase()
      const type: ContactFieldType = VALID_FIELD_TYPES.includes(
        rawType as ContactFieldType
      )
        ? (rawType as ContactFieldType)
        : 'text'

      const label = String(obj.label ?? `Veld ${index + 1}`).trim()
      const id =
        String(obj.id ?? obj.name ?? '').trim() ||
        `veld-${index + 1}-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`

      const placeholder =
        typeof obj.placeholder === 'string' ? obj.placeholder : ''

      let options: string[] | undefined
      if (type === 'select') {
        if (Array.isArray(obj.options)) {
          options = obj.options.map((o) => String(o).trim()).filter(Boolean)
        } else if (typeof obj.options === 'string') {
          options = obj.options
            .split(',')
            .map((o) => o.trim())
            .filter(Boolean)
        } else {
          options = []
        }
      }

      return {
        id,
        label,
        type,
        placeholder,
        required: Boolean(obj.required),
        ...(options ? { options } : {}),
      }
    })
    .filter((f): f is ContactField => f !== null)
}

export function normalizeCustomPage(
  row: Record<string, unknown>
): CustomPage {
  return {
    id: String(row.id ?? ''),
    slug: String(row.slug ?? '').trim().toLowerCase(),
    title: String(row.title ?? '').trim(),
    subtitle: typeof row.subtitle === 'string' && row.subtitle.trim() ? row.subtitle : null,
    content: typeof row.content === 'string' ? row.content : '',
    image_url:
      typeof row.image_url === 'string' && row.image_url.trim()
        ? row.image_url.trim()
        : null,
    cta_label:
      typeof row.cta_label === 'string' && row.cta_label.trim()
        ? row.cta_label.trim()
        : null,
    cta_link:
      typeof row.cta_link === 'string' && row.cta_link.trim()
        ? row.cta_link.trim()
        : null,
    is_published: row.is_published === undefined ? true : Boolean(row.is_published),
    show_in_nav: row.show_in_nav === undefined ? true : Boolean(row.show_in_nav),
    show_in_footer:
      row.show_in_footer === undefined ? true : Boolean(row.show_in_footer),
    sort_order: Number(row.sort_order ?? 0),
    created_at: String(row.created_at ?? ''),
  }
}

export function normalizeSiteSettings(
  raw: Record<string, unknown> | null | undefined
): SiteSettings {
  if (!raw) return DEFAULT_SITE_SETTINGS

  const str = (key: keyof SiteSettings, fallback: string): string => {
    const val = raw[key]
    return typeof val === 'string' ? val : fallback
  }

  const nullableStr = (
    key: 'logo_url' | 'favicon_url' | 'hero_image_url' | 'about_image_url'
  ): string | null => {
    const val = raw[key]
    if (typeof val !== 'string') return null
    const trimmed = val.trim()
    return trimmed ? trimmed : null
  }

  return {
    id: Number(raw.id ?? 1),
    site_name: str('site_name', DEFAULT_SITE_SETTINGS.site_name),
    tagline: str('tagline', DEFAULT_SITE_SETTINGS.tagline),
    logo_url: nullableStr('logo_url'),
    favicon_url: nullableStr('favicon_url'),
    primary_color: isHexColor(raw.primary_color)
      ? raw.primary_color.trim()
      : DEFAULT_PRIMARY_COLOR,
    secondary_color: isHexColor(raw.secondary_color)
      ? raw.secondary_color.trim()
      : DEFAULT_SECONDARY_COLOR,
    announcement_enabled: Boolean(raw.announcement_enabled),
    announcement_text: str('announcement_text', ''),
    announcement_link: str('announcement_link', ''),
    announcement_link_label: str('announcement_link_label', ''),
    is_coming_soon:
      typeof raw.is_coming_soon === 'boolean'
        ? raw.is_coming_soon
        : DEFAULT_SITE_SETTINGS.is_coming_soon,
    coming_soon_tagline: str(
      'coming_soon_tagline',
      DEFAULT_SITE_SETTINGS.coming_soon_tagline
    ),
    coming_soon_location_label: str(
      'coming_soon_location_label',
      DEFAULT_SITE_SETTINGS.coming_soon_location_label
    ),
    coming_soon_location_text: str(
      'coming_soon_location_text',
      DEFAULT_SITE_SETTINGS.coming_soon_location_text
    ),
    coming_soon_box_text: str(
      'coming_soon_box_text',
      DEFAULT_SITE_SETTINGS.coming_soon_box_text
    ),
    public_email: str('public_email', DEFAULT_SITE_SETTINGS.public_email),
    hero_eyebrow: str('hero_eyebrow', DEFAULT_SITE_SETTINGS.hero_eyebrow),
    hero_badge: str('hero_badge', DEFAULT_SITE_SETTINGS.hero_badge),
    hero_badge_subtitle: str(
      'hero_badge_subtitle',
      DEFAULT_SITE_SETTINGS.hero_badge_subtitle
    ),
    hero_title: str('hero_title', DEFAULT_SITE_SETTINGS.hero_title),
    hero_subtitle: str('hero_subtitle', DEFAULT_SITE_SETTINGS.hero_subtitle),
    hero_cta_text: str('hero_cta_text', DEFAULT_SITE_SETTINGS.hero_cta_text),
    hero_image_url: nullableStr('hero_image_url'),
    about_eyebrow: str('about_eyebrow', DEFAULT_SITE_SETTINGS.about_eyebrow),
    about_title: str('about_title', DEFAULT_SITE_SETTINGS.about_title),
    about_text: str('about_text', DEFAULT_SITE_SETTINGS.about_text),
    about_image_url: nullableStr('about_image_url'),
    highlights_eyebrow: str(
      'highlights_eyebrow',
      DEFAULT_SITE_SETTINGS.highlights_eyebrow
    ),
    highlight_blocks: normalizeHighlightBlocks(
      raw.highlight_blocks,
      raw.category_descriptions
    ),
    menu_eyebrow: str('menu_eyebrow', DEFAULT_SITE_SETTINGS.menu_eyebrow),
    menu_title: str('menu_title', DEFAULT_SITE_SETTINGS.menu_title),
    menu_subtitle: str('menu_subtitle', DEFAULT_SITE_SETTINGS.menu_subtitle),
    menu_disclaimer_title: str(
      'menu_disclaimer_title',
      DEFAULT_SITE_SETTINGS.menu_disclaimer_title
    ),
    menu_disclaimer_text: str(
      'menu_disclaimer_text',
      DEFAULT_SITE_SETTINGS.menu_disclaimer_text
    ),
    address: str('address', DEFAULT_SITE_SETTINGS.address),
    opening_hours:
      raw.opening_hours !== undefined && raw.opening_hours !== null
        ? normalizeOpeningHours(raw.opening_hours)
        : DEFAULT_SITE_SETTINGS.opening_hours,
    phone: str('phone', DEFAULT_SITE_SETTINGS.phone),
    whatsapp_url: str('whatsapp_url', DEFAULT_SITE_SETTINGS.whatsapp_url),
    instagram_url: str('instagram_url', DEFAULT_SITE_SETTINGS.instagram_url),
    footer_text: str('footer_text', DEFAULT_SITE_SETTINGS.footer_text),
    contact_title: str('contact_title', DEFAULT_SITE_SETTINGS.contact_title),
    contact_subtitle: str(
      'contact_subtitle',
      DEFAULT_SITE_SETTINGS.contact_subtitle
    ),
    contact_success_message: str(
      'contact_success_message',
      DEFAULT_SITE_SETTINGS.contact_success_message
    ),
    contact_fields:
      raw.contact_fields !== undefined && raw.contact_fields !== null
        ? normalizeContactFields(raw.contact_fields)
        : DEFAULT_SITE_SETTINGS.contact_fields,
  }
}

export function formatInstagramHandle(url: string): string {
  const trimmed = url.trim()
  if (!trimmed) return '@qisir_amsterdam'
  if (trimmed.startsWith('@')) return trimmed
  try {
    const parsed = new URL(
      trimmed.startsWith('http') ? trimmed : `https://${trimmed}`
    )
    const seg = parsed.pathname.split('/').filter(Boolean)[0]
    return seg ? `@${seg.replace(/^@/, '')}` : '@qisir_amsterdam'
  } catch {
    return '@qisir_amsterdam'
  }
}

export function normalizeExternalUrl(url: string): string {
  const trimmed = url.trim()
  if (!trimmed) return ''
  if (trimmed.startsWith('@')) {
    return `https://www.instagram.com/${trimmed.slice(1)}/`
  }
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

export function normalizeWhatsAppUrl(input: string): string {
  const trimmed = input.trim()
  if (!trimmed) return ''
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  let digits = trimmed.replace(/[^\d+]/g, '')
  if (digits.startsWith('00')) digits = digits.slice(2)
  else if (digits.startsWith('+')) digits = digits.slice(1)
  else if (digits.startsWith('0')) digits = `31${digits.slice(1)}`
  if (!/^\d{8,15}$/.test(digits)) return ''
  return `https://wa.me/${digits}`
}
