import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react'
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Camera,
  Loader2,
  Plus,
  Rocket,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { useSiteSettings } from '../../context/siteSettingsStore'
import { formatFileSize } from '../../lib/format'
import {
  compressSiteImage,
  type CompressedImageResult,
} from '../../lib/imageCompression'
import {
  deleteSiteImageFromStorage,
  isSupabaseConfigured,
  supabase,
  uploadSiteImage,
} from '../../lib/supabase'
import type { HighlightBlock, OpeningHoursRow } from '../../types/siteSettings'

interface SiteContentTabProps {
  onToast: (message: string) => void
}

function formatSaveError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err ?? '')
  if (
    msg.includes('schema cache') ||
    msg.includes('does not exist') ||
    msg.includes('PGRST204')
  ) {
    return 'Een aantal nieuwe velden staan nog niet in Supabase. Voer eenmalig supabase/upgrade_full_cms.sql uit in de Supabase SQL Editor en sla daarna opnieuw op.'
  }
  return msg || 'Opslaan is mislukt. Probeer het opnieuw.'
}

interface ImageSlotProps {
  idPrefix: string
  label: string
  description: string
  existingUrl: string | null
  pendingImage: CompressedImageResult | null
  markedForRemoval: boolean
  compressing: boolean
  disabled: boolean
  onSelectFile: (file: File) => void
  onRemove: () => void
}

function SiteImageUploadSlot({
  idPrefix,
  label,
  description,
  existingUrl,
  pendingImage,
  markedForRemoval,
  compressing,
  disabled,
  onSelectFile,
  onRemove,
}: ImageSlotProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)

  const previewUrl = pendingImage
    ? pendingImage.previewUrl
    : markedForRemoval
      ? null
      : existingUrl

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (file) onSelectFile(file)
  }

  return (
    <div className="rounded-2xl border border-[#E6E2D6] bg-[#FAF9F5] p-4">
      <span className="block text-sm font-semibold text-[#1A2622]">{label}</span>
      <p className="mt-0.5 text-xs text-[#51635C]">{description}</p>

      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#E6E2D6] bg-white sm:w-44 sm:shrink-0">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt={label}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="bg-qisir-gradient-soft flex h-full w-full flex-col items-center justify-center px-3 text-center">
              <span className="text-qisir-primary font-display text-xs font-semibold tracking-wider uppercase">
                Geen foto
              </span>
              <span className="mt-1 text-[11px] text-[#51635C]">
                Toont rustige QISIR-kaart
              </span>
            </div>
          )}

          {compressing && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-white/85 backdrop-blur-xs">
              <Loader2 className="h-5 w-5 animate-spin text-[#259B8A]" />
              <span className="text-xs font-semibold text-[#1A2622]">
                Optimaliseren...
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-2">
          <input
            ref={inputRef}
            id={`${idPrefix}-file-input`}
            type="file"
            accept="image/*"
            onChange={handleChange}
            className="hidden"
          />
          <button
            type="button"
            id={`${idPrefix}-upload-btn`}
            disabled={compressing || disabled}
            onClick={() => inputRef.current?.click()}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-[#259B8A]/35 bg-[#259B8A]/10 px-4 py-2 text-sm font-semibold text-[#1C7C6E] transition-colors hover:bg-[#259B8A]/15 disabled:opacity-60"
          >
            <Camera className="h-4 w-4" aria-hidden="true" />
            <span>{previewUrl ? 'Andere foto kiezen' : 'Foto uploaden'}</span>
          </button>

          {previewUrl && (
            <button
              type="button"
              id={`${idPrefix}-remove-btn`}
              disabled={compressing || disabled}
              onClick={onRemove}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-2xl border border-[#E6E2D6] bg-white px-4 py-2 text-xs font-semibold text-[#51635C] transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Foto verwijderen</span>
            </button>
          )}

          {pendingImage && (
            <div className="flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs text-[#1A2622] ring-1 ring-[#E6E2D6]">
              <Sparkles
                className="h-3.5 w-3.5 shrink-0 text-[#259B8A]"
                aria-hidden="true"
              />
              <span>
                {formatFileSize(pendingImage.originalSize)} →{' '}
                <strong className="text-[#259B8A]">
                  {formatFileSize(pendingImage.compressedSize)}
                </strong>{' '}
                ({pendingImage.width}×{pendingImage.height})
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function SiteContentTab({ onToast }: SiteContentTabProps) {
  const { settings, setLocalSettings, refreshSettings } = useSiteSettings()

  // Tijdelijke startpagina (Coming Soon)
  const [isComingSoon, setIsComingSoon] = useState(settings.is_coming_soon)
  const [comingSoonTagline, setComingSoonTagline] = useState(
    settings.coming_soon_tagline
  )
  const [comingSoonLocationLabel, setComingSoonLocationLabel] = useState(
    settings.coming_soon_location_label
  )
  const [comingSoonLocationText, setComingSoonLocationText] = useState(
    settings.coming_soon_location_text
  )
  const [comingSoonBoxText, setComingSoonBoxText] = useState(
    settings.coming_soon_box_text
  )
  const [publicEmail, setPublicEmail] = useState(settings.public_email)

  // Hero
  const [heroEyebrow, setHeroEyebrow] = useState(settings.hero_eyebrow)
  const [heroBadge, setHeroBadge] = useState(settings.hero_badge)
  const [heroBadgeSubtitle, setHeroBadgeSubtitle] = useState(
    settings.hero_badge_subtitle
  )
  const [heroTitle, setHeroTitle] = useState(settings.hero_title)
  const [heroSubtitle, setHeroSubtitle] = useState(settings.hero_subtitle)
  const [heroCtaText, setHeroCtaText] = useState(settings.hero_cta_text)

  // Over ons & Aanpasbare Highlight-blokken
  const [aboutEyebrow, setAboutEyebrow] = useState(settings.about_eyebrow)
  const [aboutTitle, setAboutTitle] = useState(settings.about_title)
  const [aboutText, setAboutText] = useState(settings.about_text)
  const [highlightsEyebrow, setHighlightsEyebrow] = useState(
    settings.highlights_eyebrow
  )
  const [highlightBlocks, setHighlightBlocks] = useState<HighlightBlock[]>(
    settings.highlight_blocks
  )

  // Menukaart-pagina teksten
  const [menuEyebrow, setMenuEyebrow] = useState(settings.menu_eyebrow)
  const [menuTitle, setMenuTitle] = useState(settings.menu_title)
  const [menuSubtitle, setMenuSubtitle] = useState(settings.menu_subtitle)
  const [menuDisclaimerTitle, setMenuDisclaimerTitle] = useState(
    settings.menu_disclaimer_title
  )
  const [menuDisclaimerText, setMenuDisclaimerText] = useState(
    settings.menu_disclaimer_text
  )

  // Praktische info & Footer
  const [address, setAddress] = useState(settings.address)
  const [phone, setPhone] = useState(settings.phone)
  const [whatsappUrl, setWhatsappUrl] = useState(settings.whatsapp_url)
  const [instagramUrl, setInstagramUrl] = useState(settings.instagram_url)
  const [footerText, setFooterText] = useState(settings.footer_text)
  const [openingHours, setOpeningHours] = useState<OpeningHoursRow[]>(
    settings.opening_hours.length > 0
      ? settings.opening_hours
      : [{ day: '', hours: '' }]
  )

  // Image states
  const [pendingHeroImage, setPendingHeroImage] =
    useState<CompressedImageResult | null>(null)
  const [removeHeroImage, setRemoveHeroImage] = useState(false)
  const [compressingHero, setCompressingHero] = useState(false)

  const [pendingAboutImage, setPendingAboutImage] =
    useState<CompressedImageResult | null>(null)
  const [removeAboutImage, setRemoveAboutImage] = useState(false)
  const [compressingAbout, setCompressingAbout] = useState(false)

  const [saving, setSaving] = useState(false)
  const [savingComingSoon, setSavingComingSoon] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    return () => {
      if (pendingHeroImage?.previewUrl) {
        URL.revokeObjectURL(pendingHeroImage.previewUrl)
      }
    }
  }, [pendingHeroImage])

  useEffect(() => {
    return () => {
      if (pendingAboutImage?.previewUrl) {
        URL.revokeObjectURL(pendingAboutImage.previewUrl)
      }
    }
  }, [pendingAboutImage])

  const handleSelectHeroFile = async (file: File) => {
    setError(null)
    setCompressingHero(true)
    try {
      const result = await compressSiteImage(file)
      setPendingHeroImage((prev) => {
        if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl)
        return result
      })
      setRemoveHeroImage(false)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Kon de hero-afbeelding niet verwerken.'
      )
    } finally {
      setCompressingHero(false)
    }
  }

  const handleSelectAboutFile = async (file: File) => {
    setError(null)
    setCompressingAbout(true)
    try {
      const result = await compressSiteImage(file)
      setPendingAboutImage((prev) => {
        if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl)
        return result
      })
      setRemoveAboutImage(false)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Kon de Over ons-afbeelding niet verwerken.'
      )
    } finally {
      setCompressingAbout(false)
    }
  }

  // Highlight blocks actions
  const updateBlock = (
    index: number,
    patch: Partial<HighlightBlock>
  ) => {
    setHighlightBlocks((prev) =>
      prev.map((block, idx) => (idx === index ? { ...block, ...patch } : block))
    )
  }

  const moveBlock = (index: number, dir: -1 | 1) => {
    setHighlightBlocks((prev) => {
      const target = index + dir
      if (target < 0 || target >= prev.length) return prev
      const copy = [...prev]
      const [moved] = copy.splice(index, 1)
      copy.splice(target, 0, moved)
      return copy
    })
  }

  const addBlock = () => {
    setHighlightBlocks((prev) => [
      ...prev,
      { title: '', description: '', link: '/menu' },
    ])
  }

  const removeBlock = (index: number) => {
    setHighlightBlocks((prev) => prev.filter((_, idx) => idx !== index))
  }

  // Opening hours actions
  const updateHourRow = (
    index: number,
    field: keyof OpeningHoursRow,
    value: string
  ) => {
    setOpeningHours((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: value } : row))
    )
  }

  const moveHourRow = (index: number, dir: -1 | 1) => {
    setOpeningHours((prev) => {
      const target = index + dir
      if (target < 0 || target >= prev.length) return prev
      const copy = [...prev]
      const [moved] = copy.splice(index, 1)
      copy.splice(target, 0, moved)
      return copy
    })
  }

  const addHourRow = () => {
    setOpeningHours((prev) => [...prev, { day: '', hours: '' }])
  }

  const removeHourRow = (index: number) => {
    setOpeningHours((prev) => prev.filter((_, idx) => idx !== index))
  }

  const handleSaveComingSoon = async () => {
    setError(null)
    setSavingComingSoon(true)

    const comingSoonPayload = {
      id: 1,
      is_coming_soon: isComingSoon,
      coming_soon_tagline: comingSoonTagline.trim(),
      coming_soon_location_label: comingSoonLocationLabel.trim(),
      coming_soon_location_text: comingSoonLocationText.trim(),
      coming_soon_box_text: comingSoonBoxText.trim(),
      public_email: publicEmail.trim(),
    }

    if (!isSupabaseConfigured || !supabase) {
      setLocalSettings({
        ...settings,
        ...comingSoonPayload,
      })
      setSavingComingSoon(false)
      onToast(
        isComingSoon
          ? 'Tijdelijke startpagina opgeslagen (Coming Soon actief, demo-modus).'
          : 'Volledige website is nu live op / (demo-modus).'
      )
      return
    }

    try {
      const { error: upsertError } = await supabase
        .from('site_settings')
        .upsert(comingSoonPayload, { onConflict: 'id' })

      if (upsertError) throw upsertError

      await refreshSettings()
      onToast(
        isComingSoon
          ? 'Tijdelijke startpagina opgeslagen (Coming Soon staat AAN).'
          : 'Opgeslagen! De volledige QISIR Amsterdam website staat nu live op /.'
      )
    } catch (err) {
      console.error('Fout bij opslaan Coming Soon-instellingen:', err)
      setError(formatSaveError(err))
    } finally {
      setSavingComingSoon(false)
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    const cleanedHours = openingHours
      .map((row) => ({ day: row.day.trim(), hours: row.hours.trim() }))
      .filter((row) => row.day || row.hours)

    const cleanedBlocks = highlightBlocks
      .map((block) => ({
        title: block.title.trim(),
        description: block.description.trim(),
        link: block.link.trim(),
      }))
      .filter((block) => block.title || block.description)

    setSaving(true)

    if (!isSupabaseConfigured || !supabase) {
      const nextHeroUrl = pendingHeroImage
        ? URL.createObjectURL(pendingHeroImage.file)
        : removeHeroImage
          ? null
          : settings.hero_image_url
      const nextAboutUrl = pendingAboutImage
        ? URL.createObjectURL(pendingAboutImage.file)
        : removeAboutImage
          ? null
          : settings.about_image_url

      setLocalSettings({
        ...settings,
        is_coming_soon: isComingSoon,
        coming_soon_tagline: comingSoonTagline.trim(),
        coming_soon_location_label: comingSoonLocationLabel.trim(),
        coming_soon_location_text: comingSoonLocationText.trim(),
        coming_soon_box_text: comingSoonBoxText.trim(),
        public_email: publicEmail.trim(),
        hero_eyebrow: heroEyebrow.trim(),
        hero_badge: heroBadge.trim(),
        hero_badge_subtitle: heroBadgeSubtitle.trim(),
        hero_title: heroTitle.trim(),
        hero_subtitle: heroSubtitle.trim(),
        hero_cta_text: heroCtaText.trim(),
        hero_image_url: nextHeroUrl,
        about_eyebrow: aboutEyebrow.trim(),
        about_title: aboutTitle.trim(),
        about_text: aboutText.trim(),
        about_image_url: nextAboutUrl,
        highlights_eyebrow: highlightsEyebrow.trim(),
        highlight_blocks: cleanedBlocks,
        menu_eyebrow: menuEyebrow.trim(),
        menu_title: menuTitle.trim(),
        menu_subtitle: menuSubtitle.trim(),
        menu_disclaimer_title: menuDisclaimerTitle.trim(),
        menu_disclaimer_text: menuDisclaimerText.trim(),
        address: address.trim(),
        phone: phone.trim(),
        whatsapp_url: whatsappUrl.trim(),
        instagram_url: instagramUrl.trim(),
        footer_text: footerText.trim(),
        opening_hours: cleanedHours,
      })

      setPendingHeroImage(null)
      setPendingAboutImage(null)
      setRemoveHeroImage(false)
      setRemoveAboutImage(false)
      setSaving(false)
      onToast('Alle teksten, blokken en foto’s bijgewerkt (demo-modus).')
      return
    }

    let uploadedHeroUrl: string | null = null
    let uploadedAboutUrl: string | null = null
    const oldHeroUrl = settings.hero_image_url
    const oldAboutUrl = settings.about_image_url

    try {
      if (pendingHeroImage) {
        const res = await uploadSiteImage(pendingHeroImage.file, 'hero')
        uploadedHeroUrl = res.publicUrl
      }

      if (pendingAboutImage) {
        const res = await uploadSiteImage(pendingAboutImage.file, 'about')
        uploadedAboutUrl = res.publicUrl
      }

      const finalHeroUrl = uploadedHeroUrl
        ? uploadedHeroUrl
        : removeHeroImage
          ? null
          : oldHeroUrl

      const finalAboutUrl = uploadedAboutUrl
        ? uploadedAboutUrl
        : removeAboutImage
          ? null
          : oldAboutUrl

      const updatePayload = {
        id: 1,
        is_coming_soon: isComingSoon,
        coming_soon_tagline: comingSoonTagline.trim(),
        coming_soon_location_label: comingSoonLocationLabel.trim(),
        coming_soon_location_text: comingSoonLocationText.trim(),
        coming_soon_box_text: comingSoonBoxText.trim(),
        public_email: publicEmail.trim(),
        hero_eyebrow: heroEyebrow.trim(),
        hero_badge: heroBadge.trim(),
        hero_badge_subtitle: heroBadgeSubtitle.trim(),
        hero_title: heroTitle.trim(),
        hero_subtitle: heroSubtitle.trim(),
        hero_cta_text: heroCtaText.trim(),
        hero_image_url: finalHeroUrl,
        about_eyebrow: aboutEyebrow.trim(),
        about_title: aboutTitle.trim(),
        about_text: aboutText.trim(),
        about_image_url: finalAboutUrl,
        highlights_eyebrow: highlightsEyebrow.trim(),
        highlight_blocks: cleanedBlocks,
        menu_eyebrow: menuEyebrow.trim(),
        menu_title: menuTitle.trim(),
        menu_subtitle: menuSubtitle.trim(),
        menu_disclaimer_title: menuDisclaimerTitle.trim(),
        menu_disclaimer_text: menuDisclaimerText.trim(),
        address: address.trim(),
        phone: phone.trim(),
        whatsapp_url: whatsappUrl.trim(),
        instagram_url: instagramUrl.trim(),
        footer_text: footerText.trim(),
        opening_hours: cleanedHours,
      }

      const { error: upsertError } = await supabase
        .from('site_settings')
        .upsert(updatePayload, { onConflict: 'id' })

      if (upsertError) throw upsertError

      if (oldHeroUrl && (uploadedHeroUrl || removeHeroImage)) {
        await deleteSiteImageFromStorage(oldHeroUrl)
      }
      if (oldAboutUrl && (uploadedAboutUrl || removeAboutImage)) {
        await deleteSiteImageFromStorage(oldAboutUrl)
      }

      setPendingHeroImage(null)
      setPendingAboutImage(null)
      setRemoveHeroImage(false)
      setRemoveAboutImage(false)

      await refreshSettings()
      onToast('Alle website-teksten, blokken en foto’s zijn opgeslagen!')
    } catch (err) {
      if (uploadedHeroUrl) await deleteSiteImageFromStorage(uploadedHeroUrl)
      if (uploadedAboutUrl) await deleteSiteImageFromStorage(uploadedAboutUrl)
      console.error('Fout bij opslaan website-instellingen:', err)
      setError(formatSaveError(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {/* Quick jump navigation */}
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap">
        <a
          href="#cms-coming-soon"
          className="shrink-0 rounded-full border border-[#259B8A]/35 bg-[#259B8A]/8 px-3.5 py-1.5 text-xs font-semibold text-[#1C7C6E] hover:bg-[#259B8A]/15"
        >
          Tijdelijke Startpagina
        </a>
        <a
          href="#cms-hero"
          className="shrink-0 rounded-full border border-[#E6E2D6] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1A2622] hover:border-[#259B8A]"
        >
          1. Startpagina (Hero)
        </a>
        <a
          href="#cms-about"
          className="shrink-0 rounded-full border border-[#E6E2D6] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1A2622] hover:border-[#259B8A]"
        >
          2. Over ons &amp; Blokken
        </a>
        <a
          href="#cms-menu-copy"
          className="shrink-0 rounded-full border border-[#E6E2D6] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1A2622] hover:border-[#259B8A]"
        >
          3. Menukaart-teksten
        </a>
        <a
          href="#cms-info"
          className="shrink-0 rounded-full border border-[#E6E2D6] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1A2622] hover:border-[#259B8A]"
        >
          4. Adres, Tijden &amp; Footer
        </a>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <AlertCircle
            className="mt-0.5 h-4.5 w-4.5 shrink-0"
            aria-hidden="true"
          />
          <span>{error}</span>
        </div>
      )}

      {/* 0. Tijdelijke Startpagina (Coming Soon) */}
      <section
        id="cms-coming-soon"
        className={`qisir-card scroll-mt-24 space-y-5 rounded-3xl p-5 sm:p-7 ${
          isComingSoon ? 'border-[#259B8A]/45 ring-1 ring-[#259B8A]/15' : ''
        }`}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="bg-qisir-gradient mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-xs">
              <Rocket className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-2xl font-medium text-[#1A2622]">
                Tijdelijke Startpagina (Coming Soon)
              </h2>
              <p className="mt-1 text-sm text-[#51635C]">
                {isComingSoon
                  ? 'Actief: bezoekers op / zien alleen de minimalistische startpagina. De rest van de site (/menu, /contact, /admin) blijft via de directe link gewoon bereikbaar.'
                  : 'Uitgeschakeld: bezoekers op / zien nu de volledige QISIR Amsterdam website met navigatiebalk en menukaart.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            id="toggle-is-coming-soon"
            role="switch"
            aria-checked={isComingSoon}
            onClick={() => setIsComingSoon((v) => !v)}
            className={`flex min-h-[54px] shrink-0 items-center justify-between gap-3.5 rounded-2xl border px-4 py-2.5 transition-all sm:justify-start ${
              isComingSoon
                ? 'border-[#259B8A] bg-[#259B8A]/10'
                : 'border-[#D8D3C5] bg-[#FAF9F5]'
            }`}
          >
            <div className="text-left leading-tight">
              <span className="block text-sm font-bold text-[#1A2622]">
                {isComingSoon ? 'Coming Soon AAN' : 'Volledige site LIVE'}
              </span>
              <span className="block text-xs text-[#51635C]">
                {isComingSoon
                  ? 'Klik om volledige site live te zetten'
                  : 'Klik om tijdelijke pagina te tonen'}
              </span>
            </div>
            <span
              className={`relative inline-flex h-7 w-13 shrink-0 items-center rounded-full transition-colors ${
                isComingSoon ? 'bg-[#259B8A]' : 'bg-[#C9C3B4]'
              }`}
            >
              <span
                className={`inline-block h-5.5 w-5.5 transform rounded-full bg-white shadow-xs transition-transform ${
                  isComingSoon ? 'translate-x-6.5' : 'translate-x-1'
                }`}
              />
            </span>
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="cs-tagline-input"
              className="block text-sm font-semibold text-[#1A2622]"
            >
              Tagline onder het logo{' '}
              <span className="font-normal text-[#51635C]">(optioneel)</span>
            </label>
            <input
              id="cs-tagline-input"
              type="text"
              value={comingSoonTagline}
              onChange={(e) => setComingSoonTagline(e.target.value)}
              placeholder="delicious fresh salads · 100% halal"
              className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-2.5 text-base text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="cs-email-input"
              className="block text-sm font-semibold text-[#1A2622]"
            >
              E-mailadres onderaan de tijdelijke pagina{' '}
              <span className="font-normal text-[#51635C]">(optioneel)</span>
            </label>
            <input
              id="cs-email-input"
              type="email"
              value={publicEmail}
              onChange={(e) => setPublicEmail(e.target.value)}
              placeholder="info@qisir.nl"
              className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-2.5 text-base text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="cs-loc-label-input"
              className="block text-sm font-semibold text-[#1A2622]"
            >
              Locatie-kopje{' '}
              <span className="font-normal text-[#51635C]">(optioneel)</span>
            </label>
            <input
              id="cs-loc-label-input"
              type="text"
              value={comingSoonLocationLabel}
              onChange={(e) => setComingSoonLocationLabel(e.target.value)}
              placeholder="location:"
              className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-2.5 text-base text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="cs-loc-text-input"
              className="block text-sm font-semibold text-[#1A2622]"
            >
              Locatie-tekst{' '}
              <span className="font-normal text-[#51635C]">(optioneel)</span>
            </label>
            <input
              id="cs-loc-text-input"
              type="text"
              value={comingSoonLocationText}
              onChange={(e) => setComingSoonLocationText(e.target.value)}
              placeholder="amsterdam — opening soon"
              className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-2.5 text-base text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="cs-box-text-input"
            className="block text-sm font-semibold text-[#1A2622]"
          >
            Hoofdtekst op de tijdelijke startpagina{' '}
            <span className="font-normal text-[#51635C]">(optioneel)</span>
          </label>
          <textarea
            id="cs-box-text-input"
            rows={2}
            value={comingSoonBoxText}
            onChange={(e) => setComingSoonBoxText(e.target.value)}
            placeholder="the best of traditional and modern kitchen in Amsterdam"
            className="mt-1.5 w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-3 text-base leading-relaxed text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EFECE2] pt-4">
          <p className="text-xs text-[#51635C]">
            Tip: velden die je leeg laat worden automatisch verborgen op{' '}
            <code>/</code>. De Instagram-link bij onderdeel 4 wordt gebruikt
            voor <em>&ldquo;follow us on instagram&rdquo;</em>.
          </p>
          <button
            type="button"
            id="save-coming-soon-btn"
            onClick={() => void handleSaveComingSoon()}
            disabled={savingComingSoon || saving}
            className="btn-qisir-primary inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl px-6 py-2 text-sm font-semibold disabled:opacity-60"
          >
            {savingComingSoon ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Opslaan...</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>Startpagina opslaan</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* 1. Hero Section */}
      <section
        id="cms-hero"
        className="qisir-card scroll-mt-24 space-y-5 rounded-3xl p-5 sm:p-7"
      >
        <div>
          <h2 className="font-display text-2xl font-medium text-[#1A2622]">
            1. Startpagina — Bovenaan (Hero)
          </h2>
          <p className="mt-1 text-sm text-[#51635C]">
            Dit is het eerste wat bezoekers zien zodra ze je website openen.
          </p>
        </div>

        <SiteImageUploadSlot
          idPrefix="hero-image"
          label="Hoofdfoto op startpagina"
          description="Wordt automatisch gecomprimeerd naar max. 1400px breed (~200 KB). Zonder foto tonen we een rustige typografische kaart."
          existingUrl={settings.hero_image_url}
          pendingImage={pendingHeroImage}
          markedForRemoval={removeHeroImage}
          compressing={compressingHero}
          disabled={saving}
          onSelectFile={(f) => void handleSelectHeroFile(f)}
          onRemove={() => {
            setPendingHeroImage(null)
            if (settings.hero_image_url) setRemoveHeroImage(true)
          }}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="site-hero-eyebrow"
              className="block text-sm font-semibold text-[#1A2622]"
            >
              Klein label boven de titel
            </label>
            <input
              id="site-hero-eyebrow"
              type="text"
              value={heroEyebrow}
              onChange={(e) => setHeroEyebrow(e.target.value)}
              placeholder="Amsterdam · Café & Cateringkeuken"
              className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-2.5 text-base text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="site-hero-cta"
              className="block text-sm font-semibold text-[#1A2622]"
            >
              Tekst op de hoofdknop
            </label>
            <input
              id="site-hero-cta"
              type="text"
              value={heroCtaText}
              onChange={(e) => setHeroCtaText(e.target.value)}
              placeholder="Bekijk de menukaart"
              className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-2.5 text-base text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="site-hero-badge"
              className="block text-sm font-semibold text-[#1A2622]"
            >
              Keurmerk / Halal-badge
            </label>
            <input
              id="site-hero-badge"
              type="text"
              value={heroBadge}
              onChange={(e) => setHeroBadge(e.target.value)}
              placeholder="100% Halal & Dagvers"
              className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-2.5 text-base text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="site-hero-badge-sub"
              className="block text-sm font-semibold text-[#1A2622]"
            >
              Korte regel onder de badge
            </label>
            <input
              id="site-hero-badge-sub"
              type="text"
              value={heroBadgeSubtitle}
              onChange={(e) => setHeroBadgeSubtitle(e.target.value)}
              placeholder="Elke ochtend vers bereid in Amsterdam"
              className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-2.5 text-base text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="site-hero-title"
            className="block text-sm font-semibold text-[#1A2622]"
          >
            Hoofdtitel
          </label>
          <input
            id="site-hero-title"
            type="text"
            value={heroTitle}
            onChange={(e) => setHeroTitle(e.target.value)}
            className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-2.5 text-base text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="site-hero-subtitle"
            className="block text-sm font-semibold text-[#1A2622]"
          >
            Introductietekst
          </label>
          <textarea
            id="site-hero-subtitle"
            rows={4}
            value={heroSubtitle}
            onChange={(e) => setHeroSubtitle(e.target.value)}
            className="mt-1.5 w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-3 text-base leading-relaxed text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
          />
        </div>
      </section>

      {/* 2. Over ons & Volledig aanpasbare Highlight-blokken */}
      <section
        id="cms-about"
        className="qisir-card scroll-mt-24 space-y-5 rounded-3xl p-5 sm:p-7"
      >
        <div>
          <h2 className="font-display text-2xl font-medium text-[#1A2622]">
            2. Over ons &amp; Uitgelichte blokken
          </h2>
          <p className="mt-1 text-sm text-[#51635C]">
            Vertel over jullie keuken en pas de titels, teksten en links van de
            uitgelichte blokken op de Homepagina volledig zelf aan.
          </p>
        </div>

        <SiteImageUploadSlot
          idPrefix="about-image"
          label="Sfeer- of keukenfoto bij Over ons"
          description="Max. 1400px breed (~200 KB). Zonder foto staan de uitgelichte blokken naast de Over ons-tekst; mét foto staan ze er overzichtelijk onder."
          existingUrl={settings.about_image_url}
          pendingImage={pendingAboutImage}
          markedForRemoval={removeAboutImage}
          compressing={compressingAbout}
          disabled={saving}
          onSelectFile={(f) => void handleSelectAboutFile(f)}
          onRemove={() => {
            setPendingAboutImage(null)
            if (settings.about_image_url) setRemoveAboutImage(true)
          }}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="site-about-eyebrow"
              className="block text-sm font-semibold text-[#1A2622]"
            >
              Klein label boven Over ons
            </label>
            <input
              id="site-about-eyebrow"
              type="text"
              value={aboutEyebrow}
              onChange={(e) => setAboutEyebrow(e.target.value)}
              placeholder="Onze keuken"
              className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-2.5 text-base text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="site-about-title"
              className="block text-sm font-semibold text-[#1A2622]"
            >
              Titel Over ons
            </label>
            <input
              id="site-about-title"
              type="text"
              value={aboutTitle}
              onChange={(e) => setAboutTitle(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-2.5 text-base text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="site-about-text"
            className="block text-sm font-semibold text-[#1A2622]"
          >
            Verhaal / beschrijving
          </label>
          <textarea
            id="site-about-text"
            rows={5}
            value={aboutText}
            onChange={(e) => setAboutText(e.target.value)}
            className="mt-1.5 w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-3 text-base leading-relaxed text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
          />
        </div>

        {/* Fully Editable Highlight Blocks */}
        <div className="border-t border-[#EFECE2] pt-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-[#1A2622]">
                Uitgelichte blokken (bijv. 01 t/m 04)
              </h3>
              <p className="text-xs text-[#51635C]">
                Pas per blok de titel, omschrijving en eventuele link aan, of voeg
                blokken toe / verwijder ze.
              </p>
            </div>
            <button
              type="button"
              id="add-highlight-block-btn"
              onClick={addBlock}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#259B8A]/35 bg-[#259B8A]/10 px-3.5 py-2 text-xs font-semibold text-[#1C7C6E] hover:bg-[#259B8A]/15"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Blok toevoegen</span>
            </button>
          </div>

          <div className="sm:max-w-sm">
            <label
              htmlFor="site-highlights-eyebrow"
              className="block text-xs font-semibold text-[#1A2622]"
            >
              Kopje boven de blokken
            </label>
            <input
              id="site-highlights-eyebrow"
              type="text"
              value={highlightsEyebrow}
              onChange={(e) => setHighlightsEyebrow(e.target.value)}
              placeholder="Ons assortiment"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#D8D3C5] bg-[#FAF9F5] px-3.5 py-2 text-sm text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="space-y-3">
            {highlightBlocks.map((block, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[#E6E2D6] bg-[#FAF9F5] p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-qisir-primary font-display text-xs font-bold tracking-wider uppercase">
                    Blok {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveBlock(idx, -1)}
                      aria-label={`Verplaats blok ${idx + 1} omhoog`}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E6E2D6] bg-white text-[#1A2622] hover:border-[#259B8A] disabled:opacity-35"
                    >
                      <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === highlightBlocks.length - 1}
                      onClick={() => moveBlock(idx, 1)}
                      aria-label={`Verplaats blok ${idx + 1} omlaag`}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E6E2D6] bg-white text-[#1A2622] hover:border-[#259B8A] disabled:opacity-35"
                    >
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeBlock(idx)}
                      aria-label={`Verwijder blok ${idx + 1}`}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E6E2D6] bg-white text-[#51635C] hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor={`hb-title-${idx}`}
                      className="block text-xs font-semibold text-[#1A2622]"
                    >
                      Titel van het blok
                    </label>
                    <input
                      id={`hb-title-${idx}`}
                      type="text"
                      value={block.title}
                      onChange={(e) =>
                        updateBlock(idx, { title: e.target.value })
                      }
                      placeholder="Bijv. Salades & Dips"
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-[#D8D3C5] bg-white px-3.5 py-2 text-sm text-[#1A2622] focus:border-[#259B8A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`hb-link-${idx}`}
                      className="block text-xs font-semibold text-[#1A2622]"
                    >
                      Link bij klikken (optioneel)
                    </label>
                    <input
                      id={`hb-link-${idx}`}
                      type="text"
                      value={block.link}
                      onChange={(e) =>
                        updateBlock(idx, { link: e.target.value })
                      }
                      placeholder="/menu of /over-ons of leeg laten"
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-[#D8D3C5] bg-white px-3.5 py-2 text-sm text-[#1A2622] focus:border-[#259B8A] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor={`hb-desc-${idx}`}
                    className="block text-xs font-semibold text-[#1A2622]"
                  >
                    Korte omschrijving
                  </label>
                  <textarea
                    id={`hb-desc-${idx}`}
                    rows={2}
                    value={block.description}
                    onChange={(e) =>
                      updateBlock(idx, { description: e.target.value })
                    }
                    placeholder="Korte tekst in dit blok..."
                    className="mt-1 w-full rounded-xl border border-[#D8D3C5] bg-white px-3.5 py-2 text-sm text-[#1A2622] focus:border-[#259B8A] focus:outline-none"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Menukaart-pagina teksten */}
      <section
        id="cms-menu-copy"
        className="qisir-card scroll-mt-24 space-y-4 rounded-3xl p-5 sm:p-7"
      >
        <div>
          <h2 className="font-display text-2xl font-medium text-[#1A2622]">
            3. Teksten op de Menukaart-pagina
          </h2>
          <p className="mt-1 text-sm text-[#51635C]">
            Pas de koptekst bovenaan de menukaart en de allergenen-melding onderaan aan.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="site-menu-eyebrow"
              className="block text-sm font-semibold text-[#1A2622]"
            >
              Klein label boven menukaart
            </label>
            <input
              id="site-menu-eyebrow"
              type="text"
              value={menuEyebrow}
              onChange={(e) => setMenuEyebrow(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-2.5 text-base text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="site-menu-title"
              className="block text-sm font-semibold text-[#1A2622]"
            >
              Titel van de menukaart
            </label>
            <input
              id="site-menu-title"
              type="text"
              value={menuTitle}
              onChange={(e) => setMenuTitle(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-2.5 text-base text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="site-menu-subtitle"
            className="block text-sm font-semibold text-[#1A2622]"
          >
            Introductietekst menukaart
          </label>
          <textarea
            id="site-menu-subtitle"
            rows={3}
            value={menuSubtitle}
            onChange={(e) => setMenuSubtitle(e.target.value)}
            className="mt-1.5 w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-3 text-base leading-relaxed text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="border-t border-[#EFECE2] pt-4 space-y-4">
          <div>
            <label
              htmlFor="site-menu-disclaimer-title"
              className="block text-sm font-semibold text-[#1A2622]"
            >
              Titel allergenen-disclaimer (onderaan menukaart)
            </label>
            <input
              id="site-menu-disclaimer-title"
              type="text"
              value={menuDisclaimerTitle}
              onChange={(e) => setMenuDisclaimerTitle(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-2.5 text-base text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="site-menu-disclaimer-text"
              className="block text-sm font-semibold text-[#1A2622]"
            >
              Tekst allergenen-disclaimer
            </label>
            <textarea
              id="site-menu-disclaimer-text"
              rows={4}
              value={menuDisclaimerText}
              onChange={(e) => setMenuDisclaimerText(e.target.value)}
              className="mt-1.5 w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-3 text-base leading-relaxed text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* 4. Practical Info, Opening Hours & Footer (zonder openbaar e-mailveld tegen spam) */}
      <section
        id="cms-info"
        className="qisir-card scroll-mt-24 space-y-5 rounded-3xl p-5 sm:p-7"
      >
        <div>
          <h2 className="font-display text-2xl font-medium text-[#1A2622]">
            4. Adres, Openingstijden, Socials &amp; Footer
          </h2>
          <p className="mt-1 text-sm text-[#51635C]">
            Wordt automatisch overal op de site bijgewerkt (Home, Contact en Footer).
            E-mailberichten lopen veilig via het contactformulier zonder openbaar
            e-mailadres.
          </p>
        </div>

        <div>
          <label
            htmlFor="site-address"
            className="block text-sm font-semibold text-[#1A2622]"
          >
            Adres (meerdere regels mogelijk)
          </label>
          <textarea
            id="site-address"
            rows={3}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder={'QISIR Amsterdam\nStraatnaam 123\n1000 AA Amsterdam'}
            className="mt-1.5 w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-3 text-base leading-relaxed text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="site-phone"
              className="block text-sm font-semibold text-[#1A2622]"
            >
              Telefoonnummer (optioneel)
            </label>
            <input
              id="site-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="020 - 123 4567"
              className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-2.5 text-base text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="site-instagram"
              className="block text-sm font-semibold text-[#1A2622]"
            >
              Instagram-link
            </label>
            <input
              id="site-instagram"
              type="url"
              value={instagramUrl}
              onChange={(e) => setInstagramUrl(e.target.value)}
              placeholder="https://www.instagram.com/qisir_amsterdam/"
              className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-2.5 text-base text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="site-whatsapp"
              className="block text-sm font-semibold text-[#1A2622]"
            >
              WhatsApp-nummer of link
            </label>
            <input
              id="site-whatsapp"
              type="text"
              value={whatsappUrl}
              onChange={(e) => setWhatsappUrl(e.target.value)}
              placeholder="0612345678 of wa.me/..."
              className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-2.5 text-base text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="site-footer-text"
            className="block text-sm font-semibold text-[#1A2622]"
          >
            Korte tekst onder het logo in de footer
          </label>
          <textarea
            id="site-footer-text"
            rows={2}
            value={footerText}
            onChange={(e) => setFooterText(e.target.value)}
            className="mt-1.5 w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-3 text-base leading-relaxed text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
          />
        </div>

        {/* Dynamic Opening Hours Rows */}
        <div className="border-t border-[#EFECE2] pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="block text-sm font-semibold text-[#1A2622]">
                Openingstijden
              </span>
              <span className="text-xs text-[#51635C]">
                Voeg dagen toe, pas tijden aan of verander de volgorde.
              </span>
            </div>
            <button
              type="button"
              id="add-opening-hours-row"
              onClick={addHourRow}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#259B8A]/35 bg-[#259B8A]/8 px-3.5 py-1.5 text-xs font-semibold text-[#1C7C6E] hover:bg-[#259B8A]/15"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Rij toevoegen</span>
            </button>
          </div>

          <div className="mt-3 space-y-2.5">
            {openingHours.map((row, idx) => (
              <div
                key={idx}
                className="flex flex-col gap-2 rounded-2xl border border-[#E6E2D6] bg-[#FAF9F5] p-3 sm:flex-row sm:items-center"
              >
                <input
                  type="text"
                  aria-label={`Dag rij ${idx + 1}`}
                  value={row.day}
                  onChange={(e) => updateHourRow(idx, 'day', e.target.value)}
                  placeholder="Bijv. Woensdag – Zaterdag"
                  className="min-h-[44px] flex-1 rounded-xl border border-[#D8D3C5] bg-white px-3.5 py-2 text-sm text-[#1A2622] focus:border-[#259B8A] focus:outline-none"
                />
                <input
                  type="text"
                  aria-label={`Tijden rij ${idx + 1}`}
                  value={row.hours}
                  onChange={(e) => updateHourRow(idx, 'hours', e.target.value)}
                  placeholder="Bijv. 10:00 – 18:00"
                  className="min-h-[44px] flex-1 rounded-xl border border-[#D8D3C5] bg-white px-3.5 py-2 text-sm text-[#1A2622] focus:border-[#259B8A] focus:outline-none sm:max-w-[220px]"
                />
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveHourRow(idx, -1)}
                    aria-label={`Verplaats rij ${idx + 1} omhoog`}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E6E2D6] bg-white text-[#1A2622] hover:border-[#259B8A] disabled:opacity-35"
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === openingHours.length - 1}
                    onClick={() => moveHourRow(idx, 1)}
                    aria-label={`Verplaats rij ${idx + 1} omlaag`}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E6E2D6] bg-white text-[#1A2622] hover:border-[#259B8A] disabled:opacity-35"
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeHourRow(idx)}
                    aria-label={`Verwijder openingstijd rij ${idx + 1}`}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E6E2D6] bg-white text-[#51635C] hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sticky Save Action */}
      <div className="sticky bottom-4 z-20 flex justify-end">
        <button
          type="submit"
          id="save-site-content-btn"
          disabled={saving || compressingHero || compressingAbout}
          className="btn-qisir-primary inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl px-8 py-3 text-base font-semibold shadow-lg disabled:opacity-60 sm:w-auto"
        >
          {saving ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              <span>Opslaan...</span>
            </>
          ) : (
            <>
              <Save className="h-5 w-5" aria-hidden="true" />
              <span>Alle teksten &amp; foto&apos;s opslaan</span>
            </>
          )}
        </button>
      </div>
    </form>
  )
}
