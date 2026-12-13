export const DEFAULT_CATEGORIES = [
  'Salades & Dips',
  'Hartig & Broodjes',
  'Zoet & Gebak',
  'Boxen & Catering',
] as const

export const STANDARD_ALLERGENS = [
  'Gluten',
  'Noten',
  "Pinda's",
  'Lactose',
  'Ei',
  'Soja',
  'Vis',
  'Schaaldieren',
  'Selderij',
  'Mosterd',
  'Sesam',
] as const

export type StandardAllergen = (typeof STANDARD_ALLERGENS)[number]

export const PRIMARY_ALLERGEN_FILTERS: readonly StandardAllergen[] = [
  'Gluten',
  'Noten',
  'Lactose',
  'Ei',
  'Soja',
  'Sesam',
]

export const SECONDARY_ALLERGEN_FILTERS: readonly StandardAllergen[] = [
  "Pinda's",
  'Vis',
  'Schaaldieren',
  'Selderij',
  'Mosterd',
]

export interface Dish {
  id: string
  name: string
  description: string | null
  category: string
  price_cents: number
  allergens: string[]
  image_url: string | null
  is_available: boolean
  sort_order: number
  created_at: string
}

export interface DishWritePayload {
  name: string
  description: string | null
  category: string
  price_cents: number
  allergens: string[]
  image_url: string | null
  is_available: boolean
  sort_order: number
}

export function getAllergenFilterLabel(allergen: string): string {
  return `Zonder ${allergen.toLowerCase()}`
}

export function getOrderedCategories(dishes: Dish[]): string[] {
  const presentCategories = new Set(
    dishes.map((dish) => dish.category.trim()).filter(Boolean)
  )

  const ordered: string[] = []

  for (const cat of DEFAULT_CATEGORIES) {
    if (presentCategories.has(cat)) {
      ordered.push(cat)
      presentCategories.delete(cat)
    }
  }

  const customCategories = Array.from(presentCategories).sort((a, b) =>
    a.localeCompare(b, 'nl')
  )

  return [...ordered, ...customCategories]
}

export function slugifyCategory(category: string): string {
  return category
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}
