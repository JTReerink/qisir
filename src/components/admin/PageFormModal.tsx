import {
  useEffect,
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
import { formatFileSize } from '../../lib/format'
import {
  compressSiteImage,
  type CompressedImageResult,
} from '../../lib/imageCompression'
import {
  RESERVED_PAGE_SLUGS,
  slugifyPageTitle,
  type CustomPage,
} from '../../types/siteSettings'

export interface PageFormSubmitData {
  payload: Omit<CustomPage, 'id' | 'image_url' | 'created_at'>
  compressedImage: CompressedImageResult | null
  removeExistingImage: boolean
}

interface PageFormModalProps {
  editingPage: CustomPage | null
  saving: boolean
  onClose: () => void
  onSubmit: (data: PageFormSubmitData) => Promise<void>
}

export function PageFormModal({
  editingPage,
  saving,
  onClose,
  onSubmit,
}: PageFormModalProps) {
  const [title, setTitle] = useState(editingPage?.title ?? '')
  const [slug, setSlug] = useState(editingPage?.slug ?? '')
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(
    Boolean(editingPage)
  )
  const [subtitle, setSubtitle] = useState(editingPage?.subtitle ?? '')
  const [content, setContent] = useState(editingPage?.content ?? '')
  const [ctaLabel, setCtaLabel] = useState(editingPage?.cta_label ?? '')
  const [ctaLink, setCtaLink] = useState(editingPage?.cta_link ?? '')
  const [isPublished, setIsPublished] = useState(
    editingPage ? editingPage.is_published : true
  )
  const [showInNav, setShowInNav] = useState(
    editingPage ? editingPage.show_in_nav : true
  )
  const [showInFooter, setShowInFooter] = useState(
    editingPage ? editingPage.show_in_footer : true
  )
  const [sortOrderInput, setSortOrderInput] = useState(
    String(editingPage?.sort_order ?? 0)
  )

  const [compressedImage, setCompressedImage] =
    useState<CompressedImageResult | null>(null)
  const [removeExistingImage, setRemoveExistingImage] = useState(false)
  const [compressing, setCompressing] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const fileInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    return () => {
      if (compressedImage?.previewUrl) {
        URL.revokeObjectURL(compressedImage.previewUrl)
      }
    }
  }, [compressedImage])

  const currentPreviewUrl = compressedImage
    ? compressedImage.previewUrl
    : removeExistingImage
      ? null
      : editingPage?.image_url ?? null

  const handleTitleChange = (nextTitle: string) => {
    setTitle(nextTitle)
    if (!slugManuallyEdited) {
      setSlug(slugifyPageTitle(nextTitle))
    }
  }

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setFormError(null)
    setCompressing(true)
    try {
      const result = await compressSiteImage(file)
      setCompressedImage((prev) => {
        if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl)
        return result
      })
      setRemoveExistingImage(false)
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Kon de afbeelding niet verwerken.'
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
    if (editingPage?.image_url) {
      setRemoveExistingImage(true)
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)

    const trimmedTitle = title.trim()
    if (!trimmedTitle) {
      setFormError('Vul een titel in voor deze pagina.')
      return
    }

    const cleanedSlug = slugifyPageTitle(slug.trim() || trimmedTitle)
    if (!cleanedSlug) {
      setFormError(
        'Vul een geldig URL-adres in (alleen letters, cijfers en streepjes).'
      )
      return
    }

    if (RESERVED_PAGE_SLUGS.has(cleanedSlug)) {
      setFormError(
        `Het adres "/${cleanedSlug}" is al in gebruik door de website zelf. Kies een ander adres (bijv. "over-ons" of "catering").`
      )
      return
    }

    const parsedSort = Number.parseInt(sortOrderInput.trim() || '0', 10)
    const safeSortOrder = Number.isFinite(parsedSort) ? parsedSort : 0

    try {
      await onSubmit({
        payload: {
          title: trimmedTitle,
          slug: cleanedSlug,
          subtitle: subtitle.trim() || null,
          content: content.trim(),
          cta_label: ctaLabel.trim() || null,
          cta_link: ctaLink.trim() || null,
          is_published: isPublished,
          show_in_nav: showInNav,
          show_in_footer: showInFooter,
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
      aria-labelledby="page-form-title"
    >
      <div className="flex max-h-[94dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[28px] border border-[#E6E2D6] bg-white shadow-2xl sm:rounded-3xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#EFECE2] px-5 py-4 sm:px-7">
          <div>
            <h2
              id="page-form-title"
              className="font-display text-2xl font-medium text-[#1A2622]"
            >
              {editingPage ? 'Pagina bewerken' : 'Nieuwe pagina maken'}
            </h2>
            <p className="text-xs text-[#51635C]">
              Bijvoorbeeld voor Over ons, Catering &amp; Verwenbox of Veelgestelde vragen.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Sluiten"
            className="flex h-11 w-11 items-center justify-center rounded-2xl text-[#51635C] hover:bg-[#FAF9F5] hover:text-[#1A2622]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Form Body */}
        <form
          id="custom-page-form"
          onSubmit={handleSubmit}
          className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6"
          noValidate
        >
          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>{formError}</span>
            </div>
          )}

          {/* Title & Slug */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="page-title-input"
                className="block text-sm font-semibold text-[#1A2622]"
              >
                Paginatitel <span className="text-red-600">*</span>
              </label>
              <input
                id="page-title-input"
                type="text"
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Bijv. Over ons"
                className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-2.5 text-base text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="page-slug-input"
                className="block text-sm font-semibold text-[#1A2622]"
              >
                Webadres (URL) <span className="text-red-600">*</span>
              </label>
              <div className="mt-1.5 flex min-h-[48px] items-center overflow-hidden rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] focus-within:border-[#259B8A] focus-within:bg-white">
                <span className="pl-3.5 text-sm font-medium text-[#51635C]">
                  /
                </span>
                <input
                  id="page-slug-input"
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => {
                    setSlugManuallyEdited(true)
                    setSlug(e.target.value)
                  }}
                  placeholder="over-ons"
                  className="w-full bg-transparent py-2.5 pr-4 pl-1 text-base text-[#1A2622] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Subtitle */}
          <div>
            <label
              htmlFor="page-subtitle-input"
              className="block text-sm font-semibold text-[#1A2622]"
            >
              Korte inleiding (optioneel)
            </label>
            <input
              id="page-subtitle-input"
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Een korte intro-zin direct onder de titel..."
              className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-2.5 text-base text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
            />
          </div>

          {/* Optional Page Image */}
          <div>
            <span className="block text-sm font-semibold text-[#1A2622]">
              Paginafoto (optioneel)
            </span>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#E6E2D6] bg-[#FAF9F5] sm:w-44 sm:shrink-0">
                {currentPreviewUrl ? (
                  <img
                    src={currentPreviewUrl}
                    alt="Voorbeeld paginafoto"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs text-[#51635C]">
                    Geen foto
                  </div>
                )}
                {compressing && (
                  <div className="absolute inset-0 flex items-center justify-center bg-white/85">
                    <Loader2 className="h-5 w-5 animate-spin text-[#259B8A]" />
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={compressing || saving}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-[#259B8A]/35 bg-[#259B8A]/10 px-4 py-2 text-sm font-semibold text-[#1C7C6E] hover:bg-[#259B8A]/15"
                >
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {currentPreviewUrl ? 'Andere foto kiezen' : 'Foto uploaden'}
                  </span>
                </button>

                {currentPreviewUrl && (
                  <button
                    type="button"
                    disabled={compressing || saving}
                    onClick={handleClearImage}
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-2xl border border-[#E6E2D6] bg-white px-4 py-2 text-xs font-semibold text-[#51635C] hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                  >
                    {editingPage?.image_url && !compressedImage ? (
                      <>
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Huidige foto verwijderen</span>
                      </>
                    ) : (
                      <>
                        <ImageOff className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Gekozen foto wissen</span>
                      </>
                    )}
                  </button>
                )}

                {compressedImage && (
                  <div className="flex items-center gap-1.5 rounded-xl bg-[#FAF9F5] px-3 py-1.5 text-xs text-[#1A2622] ring-1 ring-[#E6E2D6]">
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#259B8A]" />
                    <span>
                      {formatFileSize(compressedImage.originalSize)} →{' '}
                      <strong className="text-[#259B8A]">
                        {formatFileSize(compressedImage.compressedSize)}
                      </strong>
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Content */}
          <div>
            <label
              htmlFor="page-content-input"
              className="block text-sm font-semibold text-[#1A2622]"
            >
              Tekst op de pagina
            </label>
            <textarea
              id="page-content-input"
              rows={7}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={
                '## Ons verhaal\n\nVertel hier iets over QISIR Amsterdam...\n\n- 100% Halal en dagvers\n- Huisgemaakte recepten'
              }
              className="mt-1.5 w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-3 text-base leading-relaxed text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
            />
            <p className="mt-1.5 text-xs text-[#51635C]">
              Opmaaktip: begin een regel met{' '}
              <code className="rounded bg-[#FAF9F5] px-1">## </code> voor een
              tussenkopje, met <code className="rounded bg-[#FAF9F5] px-1">- </code>{' '}
              voor een opsomming, of gebruik{' '}
              <code className="rounded bg-[#FAF9F5] px-1">**vet**</code>.
            </p>
          </div>

          {/* Optional Bottom CTA Button */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="page-cta-label"
                className="block text-sm font-semibold text-[#1A2622]"
              >
                Knoptekst onderaan (optioneel)
              </label>
              <input
                id="page-cta-label"
                type="text"
                value={ctaLabel}
                onChange={(e) => setCtaLabel(e.target.value)}
                placeholder="Bijv. Neem contact op"
                className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-2.5 text-base text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="page-cta-link"
                className="block text-sm font-semibold text-[#1A2622]"
              >
                Knop-link (optioneel)
              </label>
              <input
                id="page-cta-link"
                type="text"
                value={ctaLink}
                onChange={(e) => setCtaLink(e.target.value)}
                placeholder="/contact of /menu"
                className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-2.5 text-base text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Visibility & Placement */}
          <div className="space-y-3 rounded-2xl border border-[#E6E2D6] bg-[#FAF9F5] p-4">
            <span className="block text-sm font-semibold text-[#1A2622]">
              Zichtbaarheid &amp; plaatsing
            </span>

            <div className="grid gap-2.5 sm:grid-cols-3">
              <label className="flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-xl border border-[#D8D3C5] bg-white px-3.5 py-2 text-sm font-medium text-[#1A2622] select-none">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="sr-only"
                />
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                    isPublished
                      ? 'border-[#259B8A] bg-[#259B8A] text-white'
                      : 'border-[#C9C3B4] bg-white'
                  }`}
                >
                  {isPublished && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                </span>
                <span>Gepubliceerd</span>
              </label>

              <label className="flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-xl border border-[#D8D3C5] bg-white px-3.5 py-2 text-sm font-medium text-[#1A2622] select-none">
                <input
                  type="checkbox"
                  checked={showInNav}
                  onChange={(e) => setShowInNav(e.target.checked)}
                  className="sr-only"
                />
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                    showInNav
                      ? 'border-[#259B8A] bg-[#259B8A] text-white'
                      : 'border-[#C9C3B4] bg-white'
                  }`}
                >
                  {showInNav && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                </span>
                <span>In navigatiemenu</span>
              </label>

              <label className="flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-xl border border-[#D8D3C5] bg-white px-3.5 py-2 text-sm font-medium text-[#1A2622] select-none">
                <input
                  type="checkbox"
                  checked={showInFooter}
                  onChange={(e) => setShowInFooter(e.target.checked)}
                  className="sr-only"
                />
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                    showInFooter
                      ? 'border-[#259B8A] bg-[#259B8A] text-white'
                      : 'border-[#C9C3B4] bg-white'
                  }`}
                >
                  {showInFooter && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                </span>
                <span>In footer</span>
              </label>
            </div>

            <div className="pt-1 sm:max-w-[200px]">
              <label
                htmlFor="page-sort-order"
                className="block text-xs font-semibold text-[#51635C]"
              >
                Volgorde in menu
              </label>
              <input
                id="page-sort-order"
                type="number"
                inputMode="numeric"
                value={sortOrderInput}
                onChange={(e) => setSortOrderInput(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#D8D3C5] bg-white px-3.5 py-2 text-sm text-[#1A2622] focus:border-[#259B8A] focus:outline-none"
              />
            </div>
          </div>
        </form>

        {/* Modal Footer */}
        <div className="flex flex-col-reverse gap-3 border-t border-[#EFECE2] bg-[#FAF9F5] px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="min-h-[48px] rounded-2xl border border-[#D8D3C5] bg-white px-6 py-2 text-sm font-semibold text-[#1A2622] hover:bg-[#FAF9F5]"
          >
            Annuleren
          </button>
          <button
            type="submit"
            form="custom-page-form"
            id="save-custom-page-btn"
            disabled={saving || compressing}
            className="btn-qisir-primary inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl px-7 py-2 text-sm font-semibold disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 className="h-4.5 w-4.5 animate-spin" aria-hidden="true" />
                <span>Opslaan...</span>
              </>
            ) : (
              <span>
                {editingPage ? 'Pagina opslaan' : 'Pagina aanmaken'}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
