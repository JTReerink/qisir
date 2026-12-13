import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react'
import {
  AlertCircle,
  Camera,
  Check,
  ImageOff,
  Loader2,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import {
  DEFAULT_CATEGORIES,
  STANDARD_ALLERGENS,
  type Dish,
  type DishWritePayload,
} from '../../types/dish'
import {
  centsToEuroInput,
  formatFileSize,
  formatPriceCents,
  parseEuroInputToCents,
} from '../../lib/format'
import {
  compressDishImage,
  type CompressedImageResult,
} from '../../lib/imageCompression'
import { DishImagePlaceholder } from '../DishImagePlaceholder'

const NEW_CATEGORY_SENTINEL = '__NEW_CATEGORY__'

export interface DishFormSubmitData {
  payload: Omit<DishWritePayload, 'image_url'>
  compressedImage: CompressedImageResult | null
  removeExistingImage: boolean
}

interface DishFormModalProps {
  editingDish: Dish | null
  existingCategories: string[]
  saving: boolean
  onClose: () => void
  onSubmit: (data: DishFormSubmitData) => Promise<void>
}

export function DishFormModal({
  editingDish,
  existingCategories,
  saving,
  onClose,
  onSubmit,
}: DishFormModalProps) {
  // Dropdown options: 4 fixed categories + any existing custom categories
  const categoryOptions = useMemo(() => {
    const merged = new Set<string>(DEFAULT_CATEGORIES)
    for (const cat of existingCategories) {
      const trimmed = cat.trim()
      if (trimmed) merged.add(trimmed)
    }
    return Array.from(merged)
  }, [existingCategories])

  const initialCat = editingDish?.category.trim() ?? DEFAULT_CATEGORIES[0]
  const initialCategoryIsKnown = categoryOptions.includes(initialCat)

  const [name, setName] = useState(editingDish?.name ?? '')
  const [description, setDescription] = useState(editingDish?.description ?? '')
  const [selectedCategory, setSelectedCategory] = useState<string>(
    initialCategoryIsKnown ? initialCat : NEW_CATEGORY_SENTINEL
  )
  const [customCategory, setCustomCategory] = useState(
    initialCategoryIsKnown ? '' : initialCat
  )
  const [priceInput, setPriceInput] = useState(
    editingDish ? centsToEuroInput(editingDish.price_cents) : ''
  )
  const [sortOrderInput, setSortOrderInput] = useState(
    String(editingDish?.sort_order ?? 0)
  )
  const [isAvailable, setIsAvailable] = useState(
    editingDish ? editingDish.is_available : true
  )
  const [selectedAllergens, setSelectedAllergens] = useState<string[]>(
    editingDish && Array.isArray(editingDish.allergens)
      ? [...editingDish.allergens]
      : []
  )

  // Photo state
  const [compressedImage, setCompressedImage] =
    useState<CompressedImageResult | null>(null)
  const [removeExistingImage, setRemoveExistingImage] = useState(false)
  const [compressing, setCompressing] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const fileInputRef = useRef<HTMLInputElement | null>(null)

  // Cleanup preview blob URL on unmount or replacement
  useEffect(() => {
    return () => {
      if (compressedImage?.previewUrl) {
        URL.revokeObjectURL(compressedImage.previewUrl)
      }
    }
  }, [compressedImage])

  const parsedPriceCents = parseEuroInputToCents(priceInput)

  const currentPreviewUrl = compressedImage
    ? compressedImage.previewUrl
    : removeExistingImage
      ? null
      : editingDish?.image_url ?? null

  const toggleAllergen = (allergen: string) => {
    setSelectedAllergens((prev) =>
      prev.includes(allergen)
        ? prev.filter((item) => item !== allergen)
        : [...prev, allergen]
    )
  }

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setFormError(null)
    setCompressing(true)
    try {
      const result = await compressDishImage(file)
      setCompressedImage((prev) => {
        if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl)
        return result
      })
      setRemoveExistingImage(false)
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Kon de afbeelding niet verwerken. Probeer een andere foto.'
      )
    } finally {
      setCompressing(false)
    }
  }

  const handleClearImage = () => {
    setCompressedImage((prev) => {
      if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl)
      return null
    })
    if (editingDish?.image_url) {
      setRemoveExistingImage(true)
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)

    const trimmedName = name.trim()
    if (!trimmedName) {
      setFormError('Vul de naam van het gerecht in.')
      return
    }

    const finalCategory =
      selectedCategory === NEW_CATEGORY_SENTINEL
        ? customCategory.trim()
        : selectedCategory.trim()

    if (!finalCategory) {
      setFormError('Kies een categorie of typ een nieuwe categorienaam in.')
      return
    }

    const cents = parseEuroInputToCents(priceInput)
    if (cents === null) {
      setFormError(
        'Vul een geldige prijs in euro’s in (bijvoorbeeld 12,50 of 12.50).'
      )
      return
    }

    const parsedSort = Number.parseInt(sortOrderInput.trim() || '0', 10)
    const safeSortOrder = Number.isFinite(parsedSort) ? parsedSort : 0

    try {
      await onSubmit({
        payload: {
          name: trimmedName,
          description: description.trim() || null,
          category: finalCategory,
          price_cents: cents,
          allergens: selectedAllergens,
          is_available: isAvailable,
          sort_order: safeSortOrder,
        },
        compressedImage,
        removeExistingImage,
      })
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Opslaan is mislukt. Probeer het opnieuw.'
      )
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1A2622]/55 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dish-form-title"
    >
      <div className="flex max-h-[94dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[28px] border border-[#E6E2D6] bg-white shadow-2xl sm:rounded-3xl">
        {/* Sticky Modal Header */}
        <div className="flex items-center justify-between border-b border-[#EFECE2] px-5 py-4 sm:px-7">
          <div>
            <h2
              id="dish-form-title"
              className="font-display text-2xl font-medium text-[#1A2622]"
            >
              {editingDish ? 'Gerecht bewerken' : 'Nieuw gerecht toevoegen'}
            </h2>
            <p className="text-xs text-[#51635C]">
              Foto&apos;s worden automatisch verkleind en gecomprimeerd voor snelle laadtijden.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Formulier sluiten"
            className="flex h-11 w-11 items-center justify-center rounded-2xl text-[#51635C] transition-colors hover:bg-[#FAF9F5] hover:text-[#1A2622]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form
          id="dish-editor-form"
          onSubmit={handleSubmit}
          className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6"
          noValidate
        >
          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          {/* Photo Upload + Client-side Canvas Compression */}
          <div>
            <span className="block text-sm font-semibold text-[#1A2622]">
              Foto van het gerecht
            </span>
            <p className="mt-0.5 text-xs text-[#51635C]">
              Max. 1200px breed · Automatisch gecomprimeerd naar WebP/JPEG (~150 KB)
            </p>

            <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#E6E2D6] bg-[#FAF9F5] sm:w-52 sm:shrink-0">
                {currentPreviewUrl ? (
                  <img
                    src={currentPreviewUrl}
                    alt="Voorbeeld van gerechtfoto"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <DishImagePlaceholder compact />
                )}

                {compressing && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/85 backdrop-blur-xs">
                    <Loader2 className="h-6 w-6 animate-spin text-[#259B8A]" />
                    <span className="text-xs font-semibold text-[#1A2622]">
                      Optimaliseren...
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col gap-2.5">
                <input
                  ref={fileInputRef}
                  id="dish-photo-input"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />

                <button
                  type="button"
                  id="dish-photo-upload-btn"
                  disabled={compressing || saving}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-[#259B8A]/35 bg-[#259B8A]/8 px-4 py-2.5 text-sm font-semibold text-[#1C7C6E] transition-colors hover:bg-[#259B8A]/14 disabled:opacity-60"
                >
                  <Camera className="h-4.5 w-4.5" aria-hidden="true" />
                  <span>
                    {currentPreviewUrl ? 'Andere foto kiezen' : 'Foto kiezen of maken'}
                  </span>
                </button>

                {currentPreviewUrl && (
                  <button
                    type="button"
                    disabled={compressing || saving}
                    onClick={handleClearImage}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-[#E6E2D6] bg-white px-4 py-2 text-xs font-semibold text-[#51635C] transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                  >
                    {editingDish?.image_url && !compressedImage ? (
                      <>
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        <span>Huidige foto verwijderen</span>
                      </>
                    ) : (
                      <>
                        <ImageOff className="h-4 w-4" aria-hidden="true" />
                        <span>Gekozen foto wissen</span>
                      </>
                    )}
                  </button>
                )}

                {compressedImage && (
                  <div className="flex items-center gap-2 rounded-xl bg-[#FAF9F5] px-3 py-2 text-xs text-[#1A2622] ring-1 ring-[#E6E2D6]">
                    <Sparkles
                      className="h-3.5 w-3.5 shrink-0 text-[#259B8A]"
                      aria-hidden="true"
                    />
                    <span>
                      Gecomprimeerd:{' '}
                      <strong>{formatFileSize(compressedImage.originalSize)}</strong> →{' '}
                      <strong className="text-[#259B8A]">
                        {formatFileSize(compressedImage.compressedSize)}
                      </strong>{' '}
                      ({compressedImage.width}×{compressedImage.height} ·{' '}
                      {compressedImage.mimeType === 'image/webp' ? 'WebP' : 'JPEG'})
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Name */}
          <div>
            <label
              htmlFor="dish-name-input"
              className="block text-sm font-semibold text-[#1A2622]"
            >
              Naam van het gerecht <span className="text-red-600">*</span>
            </label>
            <input
              id="dish-name-input"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Bijv. Signature QISIR Bulgursalade"
              className="mt-1.5 min-h-[50px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-3 text-base text-[#1A2622] transition-colors focus:border-[#259B8A] focus:bg-white focus:outline-none"
            />
          </div>

          {/* Category Dropdown + Custom Category Option */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="dish-category-select"
                className="block text-sm font-semibold text-[#1A2622]"
              >
                Categorie <span className="text-red-600">*</span>
              </label>
              <select
                id="dish-category-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="mt-1.5 min-h-[50px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-3 text-base text-[#1A2622] transition-colors focus:border-[#259B8A] focus:bg-white focus:outline-none"
              >
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value={NEW_CATEGORY_SENTINEL}>
                  + Nieuwe categorie invoeren...
                </option>
              </select>
            </div>

            {/* Price in Euros */}
            <div>
              <label
                htmlFor="dish-price-input"
                className="flex items-center justify-between text-sm font-semibold text-[#1A2622]"
              >
                <span>
                  Prijs (in euro&apos;s) <span className="text-red-600">*</span>
                </span>
                {parsedPriceCents !== null && (
                  <span className="tabular-price text-xs font-semibold text-[#259B8A]">
                    {formatPriceCents(parsedPriceCents)}
                  </span>
                )}
              </label>
              <div className="relative mt-1.5">
                <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-base font-semibold text-[#51635C]">
                  €
                </span>
                <input
                  id="dish-price-input"
                  type="text"
                  inputMode="decimal"
                  required
                  value={priceInput}
                  onChange={(e) => setPriceInput(e.target.value)}
                  placeholder="12,50"
                  className="tabular-price min-h-[50px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] py-3 pr-4 pl-9 text-base text-[#1A2622] transition-colors focus:border-[#259B8A] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Custom Category Text Input */}
          {selectedCategory === NEW_CATEGORY_SENTINEL && (
            <div className="rounded-2xl border border-[#259B8A]/30 bg-[#259B8A]/5 p-4">
              <label
                htmlFor="dish-custom-category-input"
                className="block text-sm font-semibold text-[#1A2622]"
              >
                Nieuwe categorienaam <span className="text-red-600">*</span>
              </label>
              <input
                id="dish-custom-category-input"
                type="text"
                autoFocus
                required
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder="Bijv. Warme Dranken of Seizoensspecials"
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#D8D3C5] bg-white px-4 py-2.5 text-base text-[#1A2622] focus:border-[#259B8A] focus:outline-none"
              />
            </div>
          )}

          {/* Description */}
          <div>
            <label
              htmlFor="dish-description-input"
              className="block text-sm font-semibold text-[#1A2622]"
            >
              Beschrijving
            </label>
            <textarea
              id="dish-description-input"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Korte, smakelijke omschrijving van de ingrediënten en bereiding..."
              className="mt-1.5 w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-3 text-base leading-relaxed text-[#1A2622] transition-colors focus:border-[#259B8A] focus:bg-white focus:outline-none"
            />
          </div>

          {/* Standard Allergens Checkboxes (Touch-friendly grid) */}
          <fieldset>
            <legend className="text-sm font-semibold text-[#1A2622]">
              Allergenen
            </legend>
            <p className="mt-0.5 text-xs text-[#51635C]">
              Vink alle allergenen aan die in dit gerecht voorkomen.
            </p>

            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {STANDARD_ALLERGENS.map((allergen) => {
                const checked = selectedAllergens.includes(allergen)
                return (
                  <label
                    key={allergen}
                    className={`flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-sm font-medium transition-all select-none ${
                      checked
                        ? 'border-[#259B8A] bg-[#259B8A]/10 text-[#1A2622]'
                        : 'border-[#E6E2D6] bg-[#FAF9F5] text-[#1A2622] hover:border-[#259B8A]/40'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAllergen(allergen)}
                      className="sr-only"
                    />
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        checked
                          ? 'border-[#259B8A] bg-[#259B8A] text-white'
                          : 'border-[#C9C3B4] bg-white'
                      }`}
                      aria-hidden="true"
                    >
                      {checked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                    </span>
                    <span className="truncate">{allergen}</span>
                  </label>
                )
              })}
            </div>
          </fieldset>

          {/* Availability & Sort Order */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex min-h-[60px] items-center justify-between gap-3 rounded-2xl border border-[#E6E2D6] bg-[#FAF9F5] px-4 py-3">
              <div>
                <span className="block text-sm font-semibold text-[#1A2622]">
                  Beschikbaar
                </span>
                <span className="block text-xs text-[#51635C]">
                  {isAvailable
                    ? 'Zichtbaar als leverbaar'
                    : 'Getoond als niet beschikbaar'}
                </span>
              </div>
              <button
                type="button"
                id="dish-available-switch"
                role="switch"
                aria-checked={isAvailable}
                onClick={() => setIsAvailable((v) => !v)}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                  isAvailable ? 'bg-[#259B8A]' : 'bg-[#D5D0C3]'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform ${
                    isAvailable ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div>
              <label
                htmlFor="dish-sort-order-input"
                className="block text-sm font-semibold text-[#1A2622]"
              >
                Volgorde (sort_order)
              </label>
              <input
                id="dish-sort-order-input"
                type="number"
                inputMode="numeric"
                value={sortOrderInput}
                onChange={(e) => setSortOrderInput(e.target.value)}
                className="mt-1.5 min-h-[50px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-3 text-base text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </form>

        {/* Sticky Modal Footer */}
        <div className="flex flex-col-reverse gap-3 border-t border-[#EFECE2] bg-[#FAF9F5] px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="min-h-[50px] rounded-2xl border border-[#D8D3C5] bg-white px-6 py-2.5 text-sm font-semibold text-[#1A2622] transition-colors hover:bg-[#FAF9F5] disabled:opacity-50"
          >
            Annuleren
          </button>
          <button
            type="submit"
            form="dish-editor-form"
            id="save-dish-submit-btn"
            disabled={saving || compressing}
            className="btn-qisir-primary inline-flex min-h-[50px] items-center justify-center gap-2 rounded-2xl px-7 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 className="h-4.5 w-4.5 animate-spin" aria-hidden="true" />
                <span>Opslaan...</span>
              </>
            ) : (
              <span>
                {editingDish ? 'Wijzigingen opslaan' : 'Gerecht toevoegen'}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
