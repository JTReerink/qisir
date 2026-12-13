import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react'
import { DEMO_DISHES } from '../../data/demoDishes'
import { formatPriceCents } from '../../lib/format'
import {
  deleteDishImageFromStorage,
  isSupabaseConfigured,
  supabase,
  uploadDishImage,
} from '../../lib/supabase'
import {
  DEFAULT_CATEGORIES,
  getOrderedCategories,
  type Dish,
} from '../../types/dish'
import { DishImagePlaceholder } from '../DishImagePlaceholder'
import { DeleteConfirmModal } from './DeleteConfirmModal'
import { DishFormModal, type DishFormSubmitData } from './DishFormModal'

interface DishesTabProps {
  onToast: (message: string) => void
}

export function DishesTab({ onToast }: DishesTabProps) {
  const [dishes, setDishes] = useState<Dish[]>(() =>
    isSupabaseConfigured ? [] : DEMO_DISHES
  )
  const [loadingDishes, setLoadingDishes] =
    useState<boolean>(isSupabaseConfigured)
  const [errorBanner, setErrorBanner] = useState<string | null>(null)

  const [selectedCategory, setSelectedCategory] = useState<string>('Alle')
  const [searchQuery, setSearchQuery] = useState('')
  const [togglingId, setTogglingId] = useState<string | null>(null)

  // Create/Edit modal state
  const [formOpen, setFormOpen] = useState(false)
  const [editingDish, setEditingDish] = useState<Dish | null>(null)
  const [savingForm, setSavingForm] = useState(false)

  // Delete confirmation modal state
  const [dishToDelete, setDishToDelete] = useState<Dish | null>(null)
  const [deletingDish, setDeletingDish] = useState(false)

  const loadDishesFromSupabase = useCallback(async (): Promise<Dish[]> => {
    if (!supabase) return DEMO_DISHES

    const { data, error } = await supabase
      .from('dishes')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true })

    if (error) throw error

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

  const fetchDishes = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setErrorBanner(null)
      return
    }

    setLoadingDishes(true)
    setErrorBanner(null)
    try {
      const rows = await loadDishesFromSupabase()
      setDishes(rows)
    } catch (err) {
      console.error('Fout bij laden van gerechten in beheer:', err)
      setErrorBanner(
        'Kon de gerechten niet ophalen uit Supabase. Controleer je rechten of internetverbinding.'
      )
    } finally {
      setLoadingDishes(false)
    }
  }, [loadDishesFromSupabase])

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return

    let active = true
    loadDishesFromSupabase()
      .then((rows) => {
        if (!active) return
        setDishes(rows)
        setErrorBanner(null)
      })
      .catch((err) => {
        if (!active) return
        console.error('Fout bij laden van gerechten in beheer:', err)
        setErrorBanner(
          'Kon de gerechten niet ophalen uit Supabase. Controleer je rechten of internetverbinding.'
        )
      })
      .finally(() => {
        if (active) setLoadingDishes(false)
      })

    return () => {
      active = false
    }
  }, [loadDishesFromSupabase])

  const allCategories = useMemo(() => getOrderedCategories(dishes), [dishes])

  const filteredDishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return dishes.filter((dish) => {
      if (
        selectedCategory !== 'Alle' &&
        dish.category.trim().toLowerCase() !== selectedCategory.toLowerCase()
      ) {
        return false
      }
      if (q) {
        const hay =
          `${dish.name} ${dish.description ?? ''} ${dish.category}`.toLowerCase()
        return hay.includes(q)
      }
      return true
    })
  }, [dishes, selectedCategory, searchQuery])

  const stats = useMemo(() => {
    const available = dishes.filter((d) => d.is_available).length
    return {
      total: dishes.length,
      available,
      unavailable: dishes.length - available,
    }
  }, [dishes])

  const handleToggleAvailability = async (dish: Dish) => {
    const nextValue = !dish.is_available
    setTogglingId(dish.id)
    setErrorBanner(null)

    setDishes((prev) =>
      prev.map((item) =>
        item.id === dish.id ? { ...item, is_available: nextValue } : item
      )
    )

    if (!isSupabaseConfigured || !supabase) {
      setTogglingId(null)
      onToast(
        `${dish.name} is nu ${nextValue ? 'beschikbaar' : 'niet beschikbaar'}.`
      )
      return
    }

    try {
      const { error } = await supabase
        .from('dishes')
        .update({ is_available: nextValue })
        .eq('id', dish.id)

      if (error) throw error

      onToast(
        `${dish.name} is nu ${nextValue ? 'beschikbaar' : 'niet beschikbaar'}.`
      )
    } catch (err) {
      setDishes((prev) =>
        prev.map((item) =>
          item.id === dish.id
            ? { ...item, is_available: dish.is_available }
            : item
        )
      )
      console.error('Fout bij aanpassen beschikbaarheid:', err)
      setErrorBanner(
        `Kon de beschikbaarheid van "${dish.name}" niet aanpassen. Probeer het opnieuw.`
      )
    } finally {
      setTogglingId(null)
    }
  }

  const handleFormSubmit = async ({
    payload,
    compressedImage,
    removeExistingImage,
  }: DishFormSubmitData) => {
    setSavingForm(true)
    setErrorBanner(null)

    if (!isSupabaseConfigured || !supabase) {
      const nextImageUrl = compressedImage
        ? URL.createObjectURL(compressedImage.file)
        : removeExistingImage
          ? null
          : editingDish?.image_url ?? null

      if (editingDish) {
        setDishes((prev) =>
          prev.map((item) =>
            item.id === editingDish.id
              ? { ...item, ...payload, image_url: nextImageUrl }
              : item
          )
        )
        onToast(`"${payload.name}" is bijgewerkt (demo-modus).`)
      } else {
        const newDish: Dish = {
          id: `demo-${Date.now()}`,
          ...payload,
          image_url: nextImageUrl,
          created_at: new Date().toISOString(),
        }
        setDishes((prev) => [...prev, newDish])
        onToast(`"${payload.name}" is toegevoegd (demo-modus).`)
      }
      setSavingForm(false)
      setFormOpen(false)
      setEditingDish(null)
      return
    }

    let uploadedNewUrl: string | null = null
    const oldImageUrl = editingDish?.image_url ?? null

    try {
      if (compressedImage) {
        const { publicUrl } = await uploadDishImage(compressedImage.file)
        uploadedNewUrl = publicUrl
      }

      const finalImageUrl = uploadedNewUrl
        ? uploadedNewUrl
        : removeExistingImage
          ? null
          : oldImageUrl

      const writeBody = {
        ...payload,
        image_url: finalImageUrl,
      }

      if (editingDish) {
        const { data, error } = await supabase
          .from('dishes')
          .update(writeBody)
          .eq('id', editingDish.id)
          .select()
          .single()

        if (error) throw error

        if (oldImageUrl && (uploadedNewUrl || removeExistingImage)) {
          await deleteDishImageFromStorage(oldImageUrl)
        }

        if (data) {
          setDishes((prev) =>
            prev
              .map((item) =>
                item.id === editingDish.id
                  ? {
                      ...item,
                      ...writeBody,
                      id: String(data.id),
                      created_at: String(data.created_at ?? item.created_at),
                    }
                  : item
              )
              .sort(
                (a, b) =>
                  a.sort_order - b.sort_order ||
                  a.created_at.localeCompare(b.created_at)
              )
          )
        } else {
          await fetchDishes()
        }

        onToast(`"${payload.name}" is succesvol bijgewerkt.`)
      } else {
        const { data, error } = await supabase
          .from('dishes')
          .insert(writeBody)
          .select()
          .single()

        if (error) throw error

        if (data) {
          const inserted: Dish = {
            id: String(data.id),
            name: String(data.name ?? payload.name),
            description: data.description ? String(data.description) : null,
            category: String(data.category ?? payload.category),
            price_cents: Number(data.price_cents ?? payload.price_cents),
            allergens: Array.isArray(data.allergens)
              ? data.allergens.map((a: unknown) => String(a))
              : payload.allergens,
            image_url: data.image_url ? String(data.image_url) : null,
            is_available: Boolean(data.is_available),
            sort_order: Number(data.sort_order ?? payload.sort_order),
            created_at: String(data.created_at ?? new Date().toISOString()),
          }
          setDishes((prev) =>
            [...prev, inserted].sort(
              (a, b) =>
                a.sort_order - b.sort_order ||
                a.created_at.localeCompare(b.created_at)
            )
          )
        } else {
          await fetchDishes()
        }

        onToast(`"${payload.name}" is toegevoegd aan de menukaart.`)
      }

      setFormOpen(false)
      setEditingDish(null)
    } catch (err) {
      if (uploadedNewUrl) {
        await deleteDishImageFromStorage(uploadedNewUrl)
      }
      console.error('Fout bij opslaan gerecht:', err)
      throw new Error(
        err instanceof Error
          ? err.message
          : 'Opslaan in Supabase is mislukt. Probeer het opnieuw.'
      )
    } finally {
      setSavingForm(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!dishToDelete) return
    setDeletingDish(true)
    setErrorBanner(null)

    const target = dishToDelete

    if (!isSupabaseConfigured || !supabase) {
      setDishes((prev) => prev.filter((d) => d.id !== target.id))
      onToast(`"${target.name}" is verwijderd (demo-modus).`)
      setDeletingDish(false)
      setDishToDelete(null)
      return
    }

    try {
      const { error } = await supabase
        .from('dishes')
        .delete()
        .eq('id', target.id)

      if (error) throw error

      if (target.image_url) {
        await deleteDishImageFromStorage(target.image_url)
      }

      setDishes((prev) => prev.filter((d) => d.id !== target.id))
      onToast(`"${target.name}" is definitief verwijderd.`)
      setDishToDelete(null)
    } catch (err) {
      console.error('Fout bij verwijderen gerecht:', err)
      setErrorBanner(
        `Kon "${target.name}" niet verwijderen. Probeer het opnieuw.`
      )
    } finally {
      setDeletingDish(false)
    }
  }

  return (
    <div>
      {errorBanner && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-800"
        >
          <AlertCircle
            className="mt-0.5 h-4.5 w-4.5 shrink-0"
            aria-hidden="true"
          />
          <span>{errorBanner}</span>
        </div>
      )}

      {/* Quick Stats + Primary Add CTA */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="grid grid-cols-3 gap-3 sm:max-w-md sm:flex-1">
          <div className="qisir-card rounded-2xl px-4 py-3 text-center">
            <span className="tabular-price block font-display text-2xl font-medium text-[#1A2622]">
              {stats.total}
            </span>
            <span className="text-xs font-medium text-[#51635C]">Totaal</span>
          </div>
          <div className="qisir-card rounded-2xl px-4 py-3 text-center">
            <span className="tabular-price block font-display text-2xl font-medium text-[#259B8A]">
              {stats.available}
            </span>
            <span className="text-xs font-medium text-[#51635C]">
              Beschikbaar
            </span>
          </div>
          <div className="qisir-card rounded-2xl px-4 py-3 text-center">
            <span className="tabular-price block font-display text-2xl font-medium text-[#51635C]">
              {stats.unavailable}
            </span>
            <span className="text-xs font-medium text-[#51635C]">
              Uitverkocht
            </span>
          </div>
        </div>

        <button
          type="button"
          id="admin-add-dish-btn"
          onClick={() => {
            setEditingDish(null)
            setFormOpen(true)
          }}
          className="btn-qisir-primary inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl px-6 py-3 text-base font-semibold md:w-auto"
        >
          <Plus className="h-5 w-5" aria-hidden="true" />
          <span>Nieuw gerecht toevoegen</span>
        </button>
      </div>

      {/* Category Filter & Search Controls */}
      <div className="qisir-card mt-6 space-y-4 rounded-3xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-[#51635C]"
              aria-hidden="true"
            />
            <input
              id="admin-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Zoek gerecht of categorie..."
              className="min-h-[48px] w-full rounded-2xl border border-[#E6E2D6] bg-[#FAF9F5] py-2.5 pr-4 pl-10 text-base text-[#1A2622] transition-colors placeholder:text-[#51635C]/70 focus:border-[#259B8A] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => void fetchDishes()}
            disabled={loadingDishes}
            aria-label="Gerechten vernieuwen"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-[#E6E2D6] bg-[#FAF9F5] px-4 py-2 text-sm font-semibold text-[#1A2622] transition-colors hover:border-[#259B8A]/45"
          >
            <RefreshCw
              className={`h-4 w-4 ${loadingDishes ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Vernieuwen</span>
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Filter op categorie"
          className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'Alle'}
            onClick={() => setSelectedCategory('Alle')}
            className={`min-h-[40px] shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-all ${
              selectedCategory === 'Alle'
                ? 'btn-qisir-primary'
                : 'border border-[#E6E2D6] bg-[#FAF9F5] text-[#1A2622] hover:border-[#259B8A]/45'
            }`}
          >
            Alle ({dishes.length})
          </button>
          {allCategories.map((category) => {
            const count = dishes.filter(
              (d) => d.category.trim() === category
            ).length
            const active = selectedCategory === category
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[40px] shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                  active
                    ? 'btn-qisir-primary'
                    : 'border border-[#E6E2D6] bg-[#FAF9F5] text-[#1A2622] hover:border-[#259B8A]/45'
                }`}
              >
                {category} ({count})
              </button>
            )
          })}
        </div>
      </div>

      {/* Dish List */}
      <div className="mt-6">
        {loadingDishes ? (
          <div className="space-y-4">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="flex items-center gap-4 rounded-3xl border border-[#E8E4D9] bg-white p-4"
              >
                <div className="qisir-skeleton h-20 w-24 shrink-0 rounded-2xl" />
                <div className="flex-1 space-y-2">
                  <div className="qisir-skeleton h-5 w-1/2 rounded-md" />
                  <div className="qisir-skeleton h-4 w-1/3 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredDishes.length === 0 ? (
          <div className="qisir-card rounded-3xl p-10 text-center">
            <h2 className="font-display text-2xl font-medium text-[#1A2622]">
              Geen gerechten gevonden
            </h2>
            <p className="mt-2 text-sm text-[#51635C]">
              {dishes.length === 0
                ? 'Voeg je eerste gerecht toe om de menukaart te vullen.'
                : 'Pas je zoekterm of gekozen categorie aan.'}
            </p>
            {dishes.length === 0 && (
              <button
                type="button"
                onClick={() => {
                  setEditingDish(null)
                  setFormOpen(true)
                }}
                className="btn-qisir-primary mt-5 inline-flex min-h-[48px] items-center gap-2 rounded-2xl px-6 py-2.5 text-sm font-semibold"
              >
                <Plus className="h-4.5 w-4.5" aria-hidden="true" />
                <span>Eerste gerecht toevoegen</span>
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3.5">
            {filteredDishes.map((dish) => (
              <article
                key={dish.id}
                className={`qisir-card rounded-3xl p-4 transition-opacity sm:p-5 ${
                  dish.is_available ? '' : 'bg-[#FAF9F5]/80'
                }`}
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="h-20 w-24 shrink-0 overflow-hidden rounded-2xl border border-[#E6E2D6] bg-[#FAF9F5] sm:h-22 sm:w-28">
                      {dish.image_url ? (
                        <img
                          src={dish.image_url}
                          alt={dish.name}
                          loading="lazy"
                          className={`h-full w-full object-cover ${
                            dish.is_available ? '' : 'opacity-65 grayscale-[30%]'
                          }`}
                        />
                      ) : (
                        <DishImagePlaceholder compact dishName={dish.name} />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#259B8A]/10 px-2.5 py-0.5 text-xs font-semibold text-[#1C7C6E]">
                          {dish.category}
                        </span>
                        <span className="tabular-price text-sm font-bold text-[#1A2622]">
                          {formatPriceCents(dish.price_cents)}
                        </span>
                      </div>

                      <h2 className="mt-1 font-display text-xl leading-snug font-medium text-[#1A2622]">
                        {dish.name}
                      </h2>

                      {dish.description && (
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#51635C] sm:text-sm">
                          {dish.description}
                        </p>
                      )}

                      {dish.allergens.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {dish.allergens.map((allergen) => (
                            <span
                              key={allergen}
                              className="rounded-full border border-[#E6E2D6] bg-[#FAF9F5] px-2 py-0.5 text-[0.7rem] font-medium text-[#51635C]"
                            >
                              {allergen}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EFECE2] pt-3.5 md:shrink-0 md:border-t-0 md:pt-0">
                    <div className="flex items-center gap-2.5 rounded-2xl bg-[#FAF9F5] px-3.5 py-2 ring-1 ring-[#E6E2D6]">
                      <span
                        className={`text-xs font-semibold ${
                          dish.is_available ? 'text-[#1C7C6E]' : 'text-[#51635C]'
                        }`}
                      >
                        {dish.is_available ? 'Beschikbaar' : 'Niet beschikbaar'}
                      </span>
                      <button
                        type="button"
                        id={`toggle-availability-${dish.id}`}
                        role="switch"
                        aria-checked={dish.is_available}
                        aria-label={`Beschikbaarheid van ${dish.name} omschakelen`}
                        disabled={togglingId === dish.id}
                        onClick={() => void handleToggleAvailability(dish)}
                        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors disabled:opacity-60 ${
                          dish.is_available ? 'bg-[#259B8A]' : 'bg-[#D5D0C3]'
                        }`}
                      >
                        <span
                          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform ${
                            dish.is_available ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        id={`edit-dish-${dish.id}`}
                        onClick={() => {
                          setEditingDish(dish)
                          setFormOpen(true)
                        }}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-[#D8D3C5] bg-white px-4 py-2 text-sm font-semibold text-[#1A2622] transition-colors hover:border-[#259B8A] hover:text-[#259B8A]"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                        <span>Bewerken</span>
                      </button>

                      <button
                        type="button"
                        id={`delete-dish-${dish.id}`}
                        onClick={() => setDishToDelete(dish)}
                        aria-label={`${dish.name} verwijderen`}
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl border border-[#E6E2D6] bg-white px-3 py-2 text-sm font-semibold text-[#51635C] transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {formOpen && (
        <DishFormModal
          key={editingDish ? editingDish.id : 'new-dish'}
          editingDish={editingDish}
          existingCategories={allCategories}
          saving={savingForm}
          onClose={() => {
            if (!savingForm) {
              setFormOpen(false)
              setEditingDish(null)
            }
          }}
          onSubmit={handleFormSubmit}
        />
      )}

      <DeleteConfirmModal
        dish={dishToDelete}
        deleting={deletingDish}
        onCancel={() => !deletingDish && setDishToDelete(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  )
}
