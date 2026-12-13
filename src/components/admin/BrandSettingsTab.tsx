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
  Loader2,
  Megaphone,
  Palette,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { useSiteSettings } from '../../context/siteSettingsStore'
import { formatFileSize } from '../../lib/format'
import {
  compressFaviconImage,
  compressLogoImage,
  type CompressedImageResult,
} from '../../lib/imageCompression'
import {
  deleteSiteImageFromStorage,
  isSupabaseConfigured,
  supabase,
  uploadSiteImage,
} from '../../lib/supabase'
import {
  DEFAULT_PRIMARY_COLOR,
  DEFAULT_SECONDARY_COLOR,
} from '../../types/siteSettings'

interface BrandSettingsTabProps {
  onToast: (message: string) => void
}

function formatSaveError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err ?? '')
  if (
    msg.includes('schema cache') ||
    msg.includes('does not exist') ||
    msg.includes('PGRST204')
  ) {
    return 'De nieuwe CMS-kolommen (zoals logo_url) staan nog niet in Supabase. Voer eenmalig supabase/upgrade_full_cms.sql uit in de Supabase SQL Editor en probeer daarna opnieuw.'
  }
  return msg || 'Opslaan is mislukt. Probeer het opnieuw.'
}

export function BrandSettingsTab({ onToast }: BrandSettingsTabProps) {
  const { settings, setLocalSettings, refreshSettings } = useSiteSettings()

  const [siteName, setSiteName] = useState(settings.site_name)
  const [tagline, setTagline] = useState(settings.tagline)
  const [primaryColor, setPrimaryColor] = useState(settings.primary_color)
  const [secondaryColor, setSecondaryColor] = useState(settings.secondary_color)

  // Announcement Bar
  const [announcementEnabled, setAnnouncementEnabled] = useState(
    settings.announcement_enabled
  )
  const [announcementText, setAnnouncementText] = useState(
    settings.announcement_text
  )
  const [announcementLink, setAnnouncementLink] = useState(
    settings.announcement_link
  )
  const [announcementLinkLabel, setAnnouncementLinkLabel] = useState(
    settings.announcement_link_label
  )

  // Logo & Favicon states
  const [pendingLogo, setPendingLogo] = useState<CompressedImageResult | null>(
    null
  )
  const [removeLogo, setRemoveLogo] = useState(false)
  const [compressingLogo, setCompressingLogo] = useState(false)

  const [pendingFavicon, setPendingFavicon] =
    useState<CompressedImageResult | null>(null)
  const [removeFavicon, setRemoveFavicon] = useState(false)
  const [compressingFavicon, setCompressingFavicon] = useState(false)

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const logoInputRef = useRef<HTMLInputElement | null>(null)
  const faviconInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    return () => {
      if (pendingLogo?.previewUrl) URL.revokeObjectURL(pendingLogo.previewUrl)
    }
  }, [pendingLogo])

  useEffect(() => {
    return () => {
      if (pendingFavicon?.previewUrl) {
        URL.revokeObjectURL(pendingFavicon.previewUrl)
      }
    }
  }, [pendingFavicon])

  const logoPreviewUrl = pendingLogo
    ? pendingLogo.previewUrl
    : removeLogo
      ? null
      : settings.logo_url

  const faviconPreviewUrl = pendingFavicon
    ? pendingFavicon.previewUrl
    : removeFavicon
      ? null
      : settings.favicon_url

  const handleSelectLogo = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setError(null)
    setCompressingLogo(true)
    try {
      const result = await compressLogoImage(file)
      setPendingLogo((prev) => {
        if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl)
        return result
      })
      setRemoveLogo(false)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Kon het gekozen logo niet verwerken.'
      )
    } finally {
      setCompressingLogo(false)
    }
  }

  const handleSelectFavicon = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setError(null)
    setCompressingFavicon(true)
    try {
      const result = await compressFaviconImage(file)
      setPendingFavicon((prev) => {
        if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl)
        return result
      })
      setRemoveFavicon(false)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Kon het browser-icoon niet verwerken.'
      )
    } finally {
      setCompressingFavicon(false)
    }
  }

  const handleResetColors = () => {
    setPrimaryColor(DEFAULT_PRIMARY_COLOR)
    setSecondaryColor(DEFAULT_SECONDARY_COLOR)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    const safePrimary = /^#[0-9a-fA-F]{6}$/.test(primaryColor.trim())
      ? primaryColor.trim()
      : DEFAULT_PRIMARY_COLOR
    const safeSecondary = /^#[0-9a-fA-F]{6}$/.test(secondaryColor.trim())
      ? secondaryColor.trim()
      : DEFAULT_SECONDARY_COLOR

    setSaving(true)

    if (!isSupabaseConfigured || !supabase) {
      const nextLogoUrl = pendingLogo
        ? URL.createObjectURL(pendingLogo.file)
        : removeLogo
          ? null
          : settings.logo_url
      const nextFaviconUrl = pendingFavicon
        ? URL.createObjectURL(pendingFavicon.file)
        : removeFavicon
          ? null
          : settings.favicon_url

      setLocalSettings({
        ...settings,
        site_name: siteName.trim() || 'QISIR Amsterdam',
        tagline: tagline.trim(),
        logo_url: nextLogoUrl,
        favicon_url: nextFaviconUrl,
        primary_color: safePrimary,
        secondary_color: safeSecondary,
        announcement_enabled: announcementEnabled,
        announcement_text: announcementText.trim(),
        announcement_link: announcementLink.trim(),
        announcement_link_label: announcementLinkLabel.trim(),
      })

      setPendingLogo(null)
      setPendingFavicon(null)
      setRemoveLogo(false)
      setRemoveFavicon(false)
      setSaving(false)
      onToast('Huisstijl en logo bijgewerkt (demo-modus).')
      return
    }

    let uploadedLogoUrl: string | null = null
    let uploadedFaviconUrl: string | null = null
    const oldLogoUrl = settings.logo_url
    const oldFaviconUrl = settings.favicon_url

    try {
      if (pendingLogo) {
        const res = await uploadSiteImage(pendingLogo.file, 'logo')
        uploadedLogoUrl = res.publicUrl
      }

      if (pendingFavicon) {
        const res = await uploadSiteImage(pendingFavicon.file, 'favicon')
        uploadedFaviconUrl = res.publicUrl
      }

      const finalLogoUrl = uploadedLogoUrl
        ? uploadedLogoUrl
        : removeLogo
          ? null
          : oldLogoUrl

      const finalFaviconUrl = uploadedFaviconUrl
        ? uploadedFaviconUrl
        : removeFavicon
          ? null
          : oldFaviconUrl

      const { error: upsertError } = await supabase
        .from('site_settings')
        .upsert(
          {
            id: 1,
            site_name: siteName.trim() || 'QISIR Amsterdam',
            tagline: tagline.trim(),
            logo_url: finalLogoUrl,
            favicon_url: finalFaviconUrl,
            primary_color: safePrimary,
            secondary_color: safeSecondary,
            announcement_enabled: announcementEnabled,
            announcement_text: announcementText.trim(),
            announcement_link: announcementLink.trim(),
            announcement_link_label: announcementLinkLabel.trim(),
          },
          { onConflict: 'id' }
        )

      if (upsertError) throw upsertError

      if (oldLogoUrl && (uploadedLogoUrl || removeLogo)) {
        await deleteSiteImageFromStorage(oldLogoUrl)
      }
      if (oldFaviconUrl && (uploadedFaviconUrl || removeFavicon)) {
        await deleteSiteImageFromStorage(oldFaviconUrl)
      }

      setPendingLogo(null)
      setPendingFavicon(null)
      setRemoveLogo(false)
      setRemoveFavicon(false)

      await refreshSettings()
      onToast('Huisstijl, logo en aankondiging zijn opgeslagen!')
    } catch (err) {
      if (uploadedLogoUrl) await deleteSiteImageFromStorage(uploadedLogoUrl)
      if (uploadedFaviconUrl) {
        await deleteSiteImageFromStorage(uploadedFaviconUrl)
      }
      console.error('Fout bij opslaan huisstijl:', err)
      setError(formatSaveError(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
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

      {/* Logo & Favicon Upload */}
      <section className="qisir-card space-y-5 rounded-3xl p-5 sm:p-7">
        <div>
          <h2 className="font-display text-2xl font-medium text-[#1A2622]">
            Logo &amp; Browser-icoon
          </h2>
          <p className="mt-1 text-sm text-[#51635C]">
            Upload je eigen logo (PNG, WebP of SVG met transparante achtergrond).
            Dit verschijnt direct in de navigatiebalk en onderaan de website.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {/* Logo Slot */}
          <div className="rounded-2xl border border-[#E6E2D6] bg-[#FAF9F5] p-4">
            <span className="block text-sm font-semibold text-[#1A2622]">
              Website-logo
            </span>
            <p className="mt-0.5 text-xs text-[#51635C]">
              Aanbevolen: PNG of SVG met transparante achtergrond.
            </p>

            <div className="relative mt-3 flex h-28 items-center justify-center overflow-hidden rounded-2xl border border-[#E6E2D6] bg-white p-4">
              {logoPreviewUrl ? (
                <img
                  src={logoPreviewUrl}
                  alt="Voorbeeld van website-logo"
                  className="max-h-20 max-w-full object-contain"
                />
              ) : (
                <span className="text-xs font-medium text-[#51635C]">
                  Standaard QISIR-embleem actief
                </span>
              )}

              {compressingLogo && (
                <div className="absolute inset-0 flex items-center justify-center gap-2 bg-white/85">
                  <Loader2 className="h-5 w-5 animate-spin text-[#259B8A]" />
                  <span className="text-xs font-semibold">Optimaliseren...</span>
                </div>
              )}
            </div>

            <div className="mt-3 flex flex-col gap-2">
              <input
                ref={logoInputRef}
                id="brand-logo-input"
                type="file"
                accept="image/png,image/webp,image/svg+xml,image/jpeg"
                onChange={handleSelectLogo}
                className="hidden"
              />
              <button
                type="button"
                id="brand-logo-upload-btn"
                disabled={compressingLogo || saving}
                onClick={() => logoInputRef.current?.click()}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-[#259B8A]/35 bg-[#259B8A]/10 px-4 py-2 text-sm font-semibold text-[#1C7C6E] hover:bg-[#259B8A]/15"
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
                <span>{logoPreviewUrl ? 'Ander logo kiezen' : 'Logo uploaden'}</span>
              </button>

              {logoPreviewUrl && (
                <button
                  type="button"
                  disabled={compressingLogo || saving}
                  onClick={() => {
                    setPendingLogo(null)
                    if (settings.logo_url) setRemoveLogo(true)
                  }}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-2xl border border-[#E6E2D6] bg-white px-4 py-2 text-xs font-semibold text-[#51635C] hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Logo verwijderen</span>
                </button>
              )}

              {pendingLogo && (
                <div className="flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs text-[#1A2622] ring-1 ring-[#E6E2D6]">
                  <Sparkles
                    className="h-3.5 w-3.5 shrink-0 text-[#259B8A]"
                    aria-hidden="true"
                  />
                  <span>
                    Klaar: {formatFileSize(pendingLogo.originalSize)} →{' '}
                    <strong className="text-[#259B8A]">
                      {formatFileSize(pendingLogo.compressedSize)}
                    </strong>
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Favicon Slot */}
          <div className="rounded-2xl border border-[#E6E2D6] bg-[#FAF9F5] p-4">
            <span className="block text-sm font-semibold text-[#1A2622]">
              Browser-icoon (favicon)
            </span>
            <p className="mt-0.5 text-xs text-[#51635C]">
              Het kleine vierkante icoontje in het browsertabblad.
            </p>

            <div className="relative mt-3 flex h-28 flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border border-[#E6E2D6] bg-white p-4">
              <div className="flex items-center gap-2 rounded-xl border border-[#E6E2D6] bg-[#FAF9F5] px-3 py-1.5">
                <img
                  src={faviconPreviewUrl || '/favicon.svg'}
                  alt="Favicon voorbeeld"
                  className="h-5 w-5 rounded-xs object-contain"
                />
                <span className="max-w-[140px] truncate text-xs font-medium text-[#1A2622]">
                  {siteName || 'QISIR Amsterdam'}
                </span>
              </div>
              <span className="text-[11px] text-[#51635C]">
                Voorbeeld browsertabblad
              </span>

              {compressingFavicon && (
                <div className="absolute inset-0 flex items-center justify-center gap-2 bg-white/85">
                  <Loader2 className="h-5 w-5 animate-spin text-[#259B8A]" />
                </div>
              )}
            </div>

            <div className="mt-3 flex flex-col gap-2">
              <input
                ref={faviconInputRef}
                id="brand-favicon-input"
                type="file"
                accept="image/png,image/webp,image/svg+xml,image/jpeg"
                onChange={handleSelectFavicon}
                className="hidden"
              />
              <button
                type="button"
                id="brand-favicon-upload-btn"
                disabled={compressingFavicon || saving}
                onClick={() => faviconInputRef.current?.click()}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-[#259B8A]/35 bg-[#259B8A]/10 px-4 py-2 text-sm font-semibold text-[#1C7C6E] hover:bg-[#259B8A]/15"
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
                <span>
                  {faviconPreviewUrl ? 'Ander icoon kiezen' : 'Icoon uploaden'}
                </span>
              </button>

              {faviconPreviewUrl && (
                <button
                  type="button"
                  disabled={compressingFavicon || saving}
                  onClick={() => {
                    setPendingFavicon(null)
                    if (settings.favicon_url) setRemoveFavicon(true)
                  }}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-2xl border border-[#E6E2D6] bg-white px-4 py-2 text-xs font-semibold text-[#51635C] hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Standaard icoon herstellen</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Bedrijfsnaam & Slogan */}
        <div className="grid gap-4 pt-2 sm:grid-cols-2">
          <div>
            <label
              htmlFor="brand-site-name"
              className="block text-sm font-semibold text-[#1A2622]"
            >
              Bedrijfsnaam
            </label>
            <input
              id="brand-site-name"
              type="text"
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
              placeholder="QISIR Amsterdam"
              className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-2.5 text-base text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="brand-tagline"
              className="block text-sm font-semibold text-[#1A2622]"
            >
              Korte slogan
            </label>
            <input
              id="brand-tagline"
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="Delicious fresh salads"
              className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-2.5 text-base text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Top Announcement Banner */}
      <section className="qisir-card space-y-4 rounded-3xl p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="bg-qisir-gradient-soft text-qisir-primary mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
              <Megaphone className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-2xl font-medium text-[#1A2622]">
                Aankondigingsbalk bovenaan de site
              </h2>
              <p className="mt-0.5 text-sm text-[#51635C]">
                Handig voor tijdelijke meldingen, zoals gewijzigde openingstijden,
                vakanties of speciale seizoensboxen.
              </p>
            </div>
          </div>

          <button
            type="button"
            id="brand-announcement-switch"
            role="switch"
            aria-checked={announcementEnabled}
            onClick={() => setAnnouncementEnabled((v) => !v)}
            className="flex min-h-[44px] items-center gap-3 rounded-2xl border border-[#E6E2D6] bg-[#FAF9F5] px-4 py-2"
          >
            <span className="text-sm font-semibold text-[#1A2622]">
              {announcementEnabled ? 'Zichtbaar' : 'Uitgeschakeld'}
            </span>
            <span
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                announcementEnabled ? 'bg-[#259B8A]' : 'bg-[#D5D0C3]'
              }`}
            >
              <span
                className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-xs transition-transform ${
                  announcementEnabled ? 'translate-x-5.5' : 'translate-x-1'
                }`}
              />
            </span>
          </button>
        </div>

        <div>
          <label
            htmlFor="brand-announcement-text"
            className="block text-sm font-semibold text-[#1A2622]"
          >
            Meldingstekst
          </label>
          <input
            id="brand-announcement-text"
            type="text"
            value={announcementText}
            onChange={(e) => setAnnouncementText(e.target.value)}
            placeholder="Bijv. Binnenkort open in onze nieuwe zaak in Amsterdam!"
            className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-2.5 text-base text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="brand-announcement-link"
              className="block text-sm font-semibold text-[#1A2622]"
            >
              Link (optioneel)
            </label>
            <input
              id="brand-announcement-link"
              type="text"
              value={announcementLink}
              onChange={(e) => setAnnouncementLink(e.target.value)}
              placeholder="/menu of /contact of https://..."
              className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-2.5 text-base text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="brand-announcement-link-label"
              className="block text-sm font-semibold text-[#1A2622]"
            >
              Tekst op linkknop (optioneel)
            </label>
            <input
              id="brand-announcement-link-label"
              type="text"
              value={announcementLinkLabel}
              onChange={(e) => setAnnouncementLinkLabel(e.target.value)}
              placeholder="Bijv. Bekijk het menu"
              className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-2.5 text-base text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {announcementEnabled && announcementText.trim() && (
          <div className="overflow-hidden rounded-2xl border border-[#E6E2D6]">
            <div
              className="px-4 py-2.5 text-center text-xs font-medium text-white"
              style={{
                background: `linear-gradient(125deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
              }}
            >
              <span>Voorbeeld: {announcementText}</span>
              {announcementLink.trim() && (
                <span className="ml-2 rounded-full bg-white/20 px-2.5 py-0.5 font-semibold">
                  {announcementLinkLabel.trim() || 'Meer info'} →
                </span>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Brand Colors */}
      <section className="qisir-card space-y-5 rounded-3xl p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="bg-qisir-gradient-soft text-qisir-primary mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
              <Palette className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-2xl font-medium text-[#1A2622]">
                Huisstijlkleuren
              </h2>
              <p className="mt-0.5 text-sm text-[#51635C]">
                Worden gebruikt voor knoppen, badges en subtiele accenten op de website.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetColors}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#D8D3C5] bg-white px-3.5 py-2 text-xs font-semibold text-[#51635C] hover:border-[#259B8A] hover:text-[#1A2622]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Herstel QISIR-kleuren</span>
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#E6E2D6] bg-[#FAF9F5] p-4">
            <label
              htmlFor="brand-primary-color"
              className="block text-sm font-semibold text-[#1A2622]"
            >
              Hoofdkleur (groen)
            </label>
            <div className="mt-2.5 flex items-center gap-3">
              <input
                type="color"
                aria-label="Kies hoofdkleur"
                value={
                  /^#[0-9a-fA-F]{6}$/.test(primaryColor)
                    ? primaryColor
                    : DEFAULT_PRIMARY_COLOR
                }
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="h-12 w-14 cursor-pointer rounded-xl border border-[#D8D3C5] bg-white p-1"
              />
              <input
                id="brand-primary-color"
                type="text"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="min-h-[46px] flex-1 rounded-xl border border-[#D8D3C5] bg-white px-3.5 py-2 font-mono text-sm text-[#1A2622] uppercase focus:border-[#259B8A] focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#E6E2D6] bg-[#FAF9F5] p-4">
            <label
              htmlFor="brand-secondary-color"
              className="block text-sm font-semibold text-[#1A2622]"
            >
              Accentkleur (olijf / goud)
            </label>
            <div className="mt-2.5 flex items-center gap-3">
              <input
                type="color"
                aria-label="Kies accentkleur"
                value={
                  /^#[0-9a-fA-F]{6}$/.test(secondaryColor)
                    ? secondaryColor
                    : DEFAULT_SECONDARY_COLOR
                }
                onChange={(e) => setSecondaryColor(e.target.value)}
                className="h-12 w-14 cursor-pointer rounded-xl border border-[#D8D3C5] bg-white p-1"
              />
              <input
                id="brand-secondary-color"
                type="text"
                value={secondaryColor}
                onChange={(e) => setSecondaryColor(e.target.value)}
                className="min-h-[46px] flex-1 rounded-xl border border-[#D8D3C5] bg-white px-3.5 py-2 font-mono text-sm text-[#1A2622] uppercase focus:border-[#259B8A] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-[#FAF9F5] p-4 ring-1 ring-[#E6E2D6]">
          <span className="text-xs font-semibold text-[#51635C]">Voorbeeld:</span>
          <span
            className="inline-flex rounded-full px-5 py-2 text-xs font-semibold text-white shadow-sm"
            style={{
              background: `linear-gradient(120deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
            }}
          >
            Knop in jouw kleuren
          </span>
        </div>
      </section>

      <div className="sticky bottom-4 z-20 flex justify-end">
        <button
          type="submit"
          id="save-brand-settings-btn"
          disabled={saving || compressingLogo || compressingFavicon}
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
              <span>Huisstijl &amp; logo opslaan</span>
            </>
          )}
        </button>
      </div>
    </form>
  )
}
