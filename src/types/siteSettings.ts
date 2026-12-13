export interface OpeningHoursRow {
  day: string
  hours: string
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

export interface SiteSettings {
  id: number
  hero_badge: string
  hero_title: string
  hero_subtitle: string
  hero_cta_text: string
  hero_image_url: string | null
  about_title: string
  about_text: string
  about_image_url: string | null
  address: string
  opening_hours: OpeningHoursRow[]
  phone: string
  instagram_url: string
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
    placeholder: 'Vertel ons waar we je mee kunnen helpen (bijv. datum, aantal personen of wensen)...',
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
  hero_badge: '100% Halal & Dagvers',
  hero_title: 'Delicious fresh salads, met liefde bereid.',
  hero_subtitle:
    'Welkom bij QISIR Amsterdam. In onze kleinschalige keuken bereiden we dagelijks verse salades, huisgemaakte hartige hapjes, broodjes, zoet gebak en onze bekende Verwenbox — 100% halal en vol verse kruiden.',
  hero_cta_text: 'Bekijk de menukaart',
  hero_image_url: null,
  about_title: 'Over QISIR Amsterdam',
  about_text:
    'Bij QISIR Amsterdam draait alles om verse kruiden, ambachtelijke recepten en gastvrijheid. Elke ochtend bereiden we onze salades, dips, hartige hapjes en gebak vers in eigen keuken.\n\nBinnenkort verwelkomen we je ook in onze nieuwe vestiging in Amsterdam om rustig te zitten voor lunch, thee en gebak — en gaat online vooruit bestellen live.',
  about_image_url: null,
  address: 'QISIR Amsterdam\nNieuwe vestiging — Amsterdam\nExact adres volgt binnenkort',
  opening_hours: DEFAULT_OPENING_HOURS,
  phone: '',
  instagram_url: 'https://www.instagram.com/qisir_amsterdam/',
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
    .filter((row): row is OpeningHoursRow => Boolean(row && (row.day || row.hours)))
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

  const fields = parsed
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

  return fields
}

export function normalizeSiteSettings(
  raw: Record<string, unknown> | null | undefined
): SiteSettings {
  if (!raw) return DEFAULT_SITE_SETTINGS

  const str = (key: keyof SiteSettings, fallback: string): string => {
    const val = raw[key]
    return typeof val === 'string' ? val : fallback
  }

  const nullableStr = (key: 'hero_image_url' | 'about_image_url'): string | null => {
    const val = raw[key]
    if (typeof val !== 'string') return null
    const trimmed = val.trim()
    return trimmed ? trimmed : null
  }

  return {
    id: Number(raw.id ?? 1),
    hero_badge: str('hero_badge', DEFAULT_SITE_SETTINGS.hero_badge),
    hero_title: str('hero_title', DEFAULT_SITE_SETTINGS.hero_title),
    hero_subtitle: str('hero_subtitle', DEFAULT_SITE_SETTINGS.hero_subtitle),
    hero_cta_text: str('hero_cta_text', DEFAULT_SITE_SETTINGS.hero_cta_text),
    hero_image_url: nullableStr('hero_image_url'),
    about_title: str('about_title', DEFAULT_SITE_SETTINGS.about_title),
    about_text: str('about_text', DEFAULT_SITE_SETTINGS.about_text),
    about_image_url: nullableStr('about_image_url'),
    address: str('address', DEFAULT_SITE_SETTINGS.address),
    opening_hours:
      raw.opening_hours !== undefined && raw.opening_hours !== null
        ? normalizeOpeningHours(raw.opening_hours)
        : DEFAULT_SITE_SETTINGS.opening_hours,
    phone: str('phone', DEFAULT_SITE_SETTINGS.phone),
    instagram_url: str('instagram_url', DEFAULT_SITE_SETTINGS.instagram_url),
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
