import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  FilterX,
  Info,
  RefreshCw,
  ShieldAlert,
  SlidersHorizontal,
} from 'lucide-react'
import { HalalBadge } from '../components/HalalBadge'
import { DishCard } from '../components/menu/DishCard'
import { MenuSkeleton } from '../components/menu/MenuSkeleton'
import { useSiteSettings } from '../context/siteSettingsStore'
import { DEMO_DISHES } from '../data/demoDishes'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import {
  DEFAULT_CATEGORIES,
  PRIMARY_ALLERGEN_FILTERS,
  SECONDARY_ALLERGEN_FILTERS,
  getAllergenFilterLabel,
  getOrderedCategories,
  slugifyCategory,
  type Dish,
} from '../types/dish'
import {
  formatInstagramHandle,
  normalizeExternalUrl,
} from '../types/siteSettings'

export function MenuPage() {
  const { settings } = useSiteSettings()
  const [searchParams, setSearchParams] = useSearchParams()
  const [dishes, setDishes] = useState<Dish[]>(() =>
    isSupabaseConfigured ? [] : DEMO_DISHES
  )
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [onlyAvailable, setOnlyAvailable] = useState(false)
  const [excludedAllergens, setExcludedAllergens] = useState<string[]>([])
  const [showMoreAllergens, setShowMoreAllergens] = useState(false)

  const selectedCategory = searchParams.get('categorie') || 'Alle'

  useEffect(() => {
    document.title = 'Menukaart — QISIR Amsterdam | 100% Halal & Dagvers'
  }, [])

  const loadDishesFromSupabase = useCallback(async (): Promise<Dish[]> => {
    if (!supabase) return DEMO_DISHES

    const { data, error } = await supabase
      .from('dishes')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true })

    if (error) {
      throw error
    }

    return (data ?? []).map((row) => ({
      id: String(row.id),
      name: String(row.name ?? ''),
      description: row.description ? String(row.description) : null,
      category: String(row.category ?? DEFAULT_CATEGORIES[0]),
      price_cents: Number(row.price_cents ?? 0),
      allergens: Array.isArray(row.allergens)
        ? row.allergens.map((a: unknown) => String(a))
        : [],
      image_url: row.image_url ? String(row.image_url) : null,
      is_available: Boolean(row.is_available),
      sort_order: Number(row.sort_order ?? 0),
      created_at: String(row.created_at ?? ''),
    }))
  }, [])

  const retryFetchDishes = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setDishes(DEMO_DISHES)
      setLoading(false)
      setErrorMessage(null)
      return
    }

    setLoading(true)
    setErrorMessage(null)
    try {
      const rows = await loadDishesFromSupabase()
      setDishes(rows)
    } catch (err) {
      console.error('Fout bij laden van gerechten:', err)
      setErrorMessage(
        'We konden de menukaart momenteel niet laden. Controleer je internetverbinding en probeer het opnieuw.'
      )
    } finally {
      setLoading(false)
    }
  }, [loadDishesFromSupabase])

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return

    let active = true
    loadDishesFromSupabase()
      .then((rows) => {
        if (!active) return
        setDishes(rows)
        setErrorMessage(null)
      })
      .catch((err) => {
        if (!active) return
        console.error('Fout bij laden van gerechten:', err)
        setErrorMessage(
          'We konden de menukaart momenteel niet laden. Controleer je internetverbinding en probeer het opnieuw.'
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [loadDishesFromSupabase])

  const allCategories = useMemo(() => getOrderedCategories(dishes), [dishes])

  const filteredDishes = useMemo(() => {
    const excludedLower = excludedAllergens.map((a) => a.toLowerCase())

    return dishes.filter((dish) => {
      if (onlyAvailable && !dish.is_available) {
        return false
      }

      if (
        selectedCategory !== 'Alle' &&
        dish.category.trim().toLowerCase() !== selectedCategory.trim().toLowerCase()
      ) {
        return false
      }

      if (excludedLower.length > 0) {
        const dishAllergensLower = (dish.allergens ?? []).map((a) =>
          a.trim().toLowerCase()
        )
        const containsExcluded = excludedLower.some((excluded) =>
          dishAllergensLower.includes(excluded)
        )
        if (containsExcluded) {
          return false
        }
      }

      return true
    })
  }, [dishes, onlyAvailable, excludedAllergens, selectedCategory])

  const groupedDishes = useMemo(() => {
    const categoriesToDisplay = getOrderedCategories(filteredDishes)
    return categoriesToDisplay.map((category) => ({
      category,
      items: filteredDishes.filter((d) => d.category.trim() === category),
    }))
  }, [filteredDishes])

  const toggleAllergenFilter = (allergen: string) => {
    setExcludedAllergens((prev) =>
      prev.includes(allergen)
        ? prev.filter((item) => item !== allergen)
        : [...prev, allergen]
    )
  }

  const handleCategoryChange = (category: string) => {
    const next = new URLSearchParams(searchParams)
    if (category === 'Alle') {
      next.delete('categorie')
    } else {
      next.set('categorie', category)
    }
    setSearchParams(next, { replace: true })
  }

  const hasActiveFilters =
    onlyAvailable || excludedAllergens.length > 0 || selectedCategory !== 'Alle'

  const resetAllFilters = () => {
    setOnlyAvailable(false)
    setExcludedAllergens([])
    handleCategoryChange('Alle')
  }

  const unavailableCount = useMemo(
    () => dishes.filter((d) => !d.is_available).length,
    [dishes]
  )

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-10 sm:px-6 sm:pt-12 lg:px-8">
      {/* Page Header */}
      <header className="flex flex-col justify-between gap-6 border-b border-[#E6E2D6] pb-8 md:flex-row md:items-end">
        <div>
          <div className="flex items-center gap-3">
            <span
              className="bg-qisir-gradient inline-block h-[2px] w-8 rounded-full"
              aria-hidden="true"
            />
            <span className="text-xs font-semibold tracking-[0.2em] text-[#259B8A] uppercase">
              Dagvers bereid in Amsterdam
            </span>
          </div>
          <h1 className="mt-3 font-display text-4xl font-light tracking-tight text-[#1A2622] sm:text-5xl">
            Onze Menukaart
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#51635C]">
            Ontdek onze verse salades &amp; dips, hartige hapjes, broodjes, huisgemaakt
            gebak en cateringboxen. Gebruik de filters om eenvoudig rekening te houden
            met allergenen.
          </p>
        </div>

        <HalalBadge
          variant="default"
          label={settings.hero_badge}
          className="self-start md:self-auto"
        />
      </header>

      {/* Preview Mode Notice when Supabase env vars are not set yet */}
      {!isSupabaseConfigured && (
        <div
          role="status"
          className="mt-6 flex items-start gap-3 rounded-2xl border border-[#259B8A]/25 bg-[#259B8A]/6 px-4 py-3.5 text-sm text-[#1A2622]"
        >
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-[#259B8A]"
            aria-hidden="true"
          />
          <p>
            <strong className="font-semibold">Voorbeeldweergave:</strong> Je bekijkt
            momenteel voorbeeldgerechten. Zodra{' '}
            <code className="rounded bg-white px-1.5 py-0.5 text-xs">
              VITE_SUPABASE_URL
            </code>{' '}
            en{' '}
            <code className="rounded bg-white px-1.5 py-0.5 text-xs">
              VITE_SUPABASE_ANON_KEY
            </code>{' '}
            zijn ingesteld, worden gerechten live uit Supabase geladen.
          </p>
        </div>
      )}

      {/* Filter & Controls Panel */}
      <section
        aria-label="Menukaart filteren"
        className="qisir-card mt-7 rounded-3xl p-5 sm:p-6"
      >
        {/* Row 1: Category Pills + Availability Toggle */}
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div
            role="tablist"
            aria-label="Categorieën"
            className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
          >
            <button
              type="button"
              role="tab"
              id="filter-cat-alle"
              aria-selected={selectedCategory === 'Alle'}
              onClick={() => handleCategoryChange('Alle')}
              className={`min-h-[40px] shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                selectedCategory === 'Alle'
                  ? 'btn-qisir-primary'
                  : 'border border-[#E6E2D6] bg-[#FAF9F5] text-[#1A2622] hover:border-[#259B8A]/45'
              }`}
            >
              Alle categorieën
            </button>

            {allCategories.map((category) => {
              const active =
                selectedCategory.toLowerCase() === category.toLowerCase()
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  id={`filter-cat-${slugifyCategory(category)}`}
                  aria-selected={active}
                  onClick={() => handleCategoryChange(category)}
                  className={`min-h-[40px] shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                    active
                      ? 'btn-qisir-primary'
                      : 'border border-[#E6E2D6] bg-[#FAF9F5] text-[#1A2622] hover:border-[#259B8A]/45'
                  }`}
                >
                  {category}
                </button>
              )
            })}
          </div>

          {/* Toggle: Only show available dishes */}
          <label
            htmlFor="toggle-only-available"
            className="flex min-h-[42px] shrink-0 cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[#E6E2D6] bg-[#FAF9F5] px-4 py-2 select-none sm:justify-start"
          >
            <span className="text-sm font-medium text-[#1A2622]">
              Alleen beschikbare gerechten
              {unavailableCount > 0 && (
                <span className="ml-1.5 text-xs text-[#51635C]">
                  ({dishes.length - unavailableCount}/{dishes.length})
                </span>
              )}
            </span>
            <button
              type="button"
              id="toggle-only-available"
              role="switch"
              aria-checked={onlyAvailable}
              onClick={() => setOnlyAvailable((v) => !v)}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                onlyAvailable ? 'bg-[#259B8A]' : 'bg-[#D5D0C3]'
              }`}
            >
              <span
                className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-xs transition-transform ${
                  onlyAvailable ? 'translate-x-5.5' : 'translate-x-1'
                }`}
              />
            </button>
          </label>
        </div>

        {/* Divider */}
        <div className="my-4 border-t border-[#EFECE2]" />

        {/* Row 2: Interactive Allergen Exclusion Filters */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#51635C] uppercase">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#259B8A]" aria-hidden="true" />
              <span>Filter op allergenen</span>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                id="reset-menu-filters"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-[#259B8A] transition-colors hover:bg-[#259B8A]/10"
              >
                <FilterX className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Alle filters wissen</span>
              </button>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {PRIMARY_ALLERGEN_FILTERS.map((allergen) => {
              const selected = excludedAllergens.includes(allergen)
              return (
                <button
                  key={allergen}
                  type="button"
                  id={`allergen-filter-${slugifyCategory(allergen)}`}
                  aria-pressed={selected}
                  onClick={() => toggleAllergenFilter(allergen)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-all ${
                    selected
                      ? 'border border-[#259B8A] bg-[#259B8A] text-white shadow-xs'
                      : 'border border-[#E6E2D6] bg-white text-[#1A2622] hover:border-[#259B8A]/50 hover:bg-[#FAF9F5]'
                  }`}
                >
                  {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span>{getAllergenFilterLabel(allergen)}</span>
                </button>
              )
            })}

            {showMoreAllergens &&
              SECONDARY_ALLERGEN_FILTERS.map((allergen) => {
                const selected = excludedAllergens.includes(allergen)
                return (
                  <button
                    key={allergen}
                    type="button"
                    id={`allergen-filter-${slugifyCategory(allergen)}`}
                    aria-pressed={selected}
                    onClick={() => toggleAllergenFilter(allergen)}
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-all ${
                      selected
                        ? 'border border-[#259B8A] bg-[#259B8A] text-white shadow-xs'
                        : 'border border-[#E6E2D6] bg-white text-[#1A2622] hover:border-[#259B8A]/50 hover:bg-[#FAF9F5]'
                    }`}
                  >
                    {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span>{getAllergenFilterLabel(allergen)}</span>
                  </button>
                )
              })}

            <button
              type="button"
              id="toggle-more-allergens"
              onClick={() => setShowMoreAllergens((open) => !open)}
              aria-expanded={showMoreAllergens}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-[#51635C] transition-colors hover:bg-[#FAF9F5] hover:text-[#1A2622]"
            >
              <span>{showMoreAllergens ? 'Minder allergenen' : 'Meer allergenen'}</span>
              {showMoreAllergens ? (
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Menu Content Area */}
      <div className="mt-10">
        {loading ? (
          <MenuSkeleton />
        ) : errorMessage ? (
          <div
            role="alert"
            className="qisir-card mx-auto max-w-xl rounded-3xl p-8 text-center"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-display text-2xl font-medium text-[#1A2622]">
              Menukaart tijdelijk niet beschikbaar
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#51635C]">
              {errorMessage}
            </p>
            <button
              type="button"
              onClick={() => void retryFetchDishes()}
              className="btn-qisir-primary mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Opnieuw proberen</span>
            </button>
          </div>
        ) : dishes.length === 0 ? (
          <div className="qisir-card mx-auto max-w-xl rounded-3xl p-10 text-center">
            <h2 className="font-display text-2xl font-medium text-[#1A2622]">
              De menukaart wordt momenteel gevuld
            </h2>
            <p className="mt-2 text-sm text-[#51635C]">
              Er staan op dit moment nog geen gerechten op de menukaart. Kom binnenkort
              gerust terug!
            </p>
          </div>
        ) : groupedDishes.length === 0 ? (
          <div className="qisir-card mx-auto max-w-xl rounded-3xl p-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FAF9F5] text-[#259B8A]">
              <FilterX className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-display text-2xl font-medium text-[#1A2622]">
              Geen gerechten gevonden met deze filters
            </h2>
            <p className="mt-2 text-sm text-[#51635C]">
              Probeer een of meerdere allergenenfilters uit te schakelen of kies een
              andere categorie om meer gerechten te zien.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="btn-qisir-primary mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold"
            >
              <span>Filters wissen</span>
            </button>
          </div>
        ) : (
          <div className="space-y-14">
            {groupedDishes.map(({ category, items }) => (
              <section
                key={category}
                id={`categorie-${slugifyCategory(category)}`}
                aria-labelledby={`heading-${slugifyCategory(category)}`}
                className="scroll-mt-24"
              >
                <div className="mb-6 flex items-baseline justify-between gap-4 border-b border-[#E6E2D6] pb-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="bg-qisir-gradient inline-block h-6 w-1.5 rounded-full"
                      aria-hidden="true"
                    />
                    <h2
                      id={`heading-${slugifyCategory(category)}`}
                      className="font-display text-2xl font-normal tracking-tight text-[#1A2622] sm:text-3xl"
                    >
                      {category}
                    </h2>
                  </div>
                  <span className="text-xs font-semibold text-[#51635C]">
                    {items.length} {items.length === 1 ? 'gerecht' : 'gerechten'}
                  </span>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((dish) => (
                    <DishCard key={dish.id} dish={dish} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      {/* Friendly Allergen Disclaimer at bottom */}
      <aside
        aria-labelledby="allergenen-disclaimer-titel"
        className="mt-16 rounded-3xl border border-[#E6E2D6] bg-white p-6 shadow-xs sm:p-8"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="bg-qisir-gradient-soft flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-[#259B8A]">
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="allergenen-disclaimer-titel"
              className="font-display text-xl font-medium text-[#1A2622]"
            >
              Allergenen &amp; bereiding in onze keuken
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#51635C]">
              Bij QISIR Amsterdam werken we met veel zorg en aandacht aan al onze verse
              gerechten. Omdat alle salades, dips, broodjes en gebak in dezelfde
              kleinschalige keuken worden bereid, kunnen sporen van allergenen en
              kruisbesmetting helaas nooit 100% worden uitgesloten. Heb je een ernstige
              voedselallergie of dieetwens? Laat het ons altijd even weten via onze{' '}
              <Link
                to="/contact"
                className="font-semibold text-[#259B8A] underline underline-offset-2"
              >
                contactpagina
              </Link>
              {normalizeExternalUrl(settings.instagram_url) && (
                <>
                  {' '}
                  of stuur een berichtje op Instagram{' '}
                  <a
                    href={normalizeExternalUrl(settings.instagram_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#259B8A] underline underline-offset-2"
                  >
                    {formatInstagramHandle(settings.instagram_url)}
                  </a>
                </>
              )}
              , dan denken we graag met je mee.
            </p>
          </div>
        </div>
      </aside>
    </div>
  )
}
