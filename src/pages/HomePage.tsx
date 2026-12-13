import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  UtensilsCrossed,
} from 'lucide-react'
import { HalalBadge } from '../components/HalalBadge'
import { InstagramIcon } from '../components/InstagramIcon'
import { useSiteSettings } from '../context/siteSettingsStore'
import {
  formatInstagramHandle,
  normalizeExternalUrl,
  normalizeWhatsAppUrl,
  type HighlightBlock,
} from '../types/siteSettings'

function HighlightCardWrapper({
  link,
  className,
  children,
}: {
  link: string
  className: string
  children: ReactNode
}) {
  const trimmed = link.trim()
  if (!trimmed) {
    return <div className={className}>{children}</div>
  }
  if (trimmed.startsWith('/')) {
    return (
      <Link to={trimmed} className={className}>
        {children}
      </Link>
    )
  }
  return (
    <a
      href={normalizeExternalUrl(trimmed)}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {children}
    </a>
  )
}

function HeroVisualCard({
  imageUrl,
  badgeText,
  badgeSubtitle,
  siteName,
  tagline,
  primaryColor,
  secondaryColor,
}: {
  imageUrl: string | null
  badgeText: string
  badgeSubtitle: string
  siteName: string
  tagline: string
  primaryColor: string
  secondaryColor: string
}) {
  const [imgError, setImgError] = useState(false)
  const showImage = Boolean(imageUrl && !imgError)

  if (showImage) {
    return (
      <div className="relative">
        <div
          className="bg-qisir-gradient pointer-events-none absolute -inset-2.5 rounded-[34px] opacity-15 blur-xl"
          aria-hidden="true"
        />
        <div className="relative overflow-hidden rounded-[28px] border border-[#E6E2D6] bg-white p-2.5 shadow-xl shadow-[#1A2622]/8">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] bg-[#FAF9F5]">
            <img
              src={imageUrl!}
              alt={siteName}
              className="h-full w-full object-cover"
              fetchPriority="high"
              onError={() => setImgError(true)}
            />
          </div>
          {badgeText.trim() && (
            <div className="mt-3 sm:absolute sm:bottom-6 sm:left-6 sm:mt-0">
              <HalalBadge
                variant="overlay"
                label={badgeText}
                subtitle={badgeSubtitle}
              />
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="relative">
      <div
        className="bg-qisir-gradient pointer-events-none absolute -inset-2 rounded-[34px] opacity-15 blur-xl"
        aria-hidden="true"
      />
      <div className="relative overflow-hidden rounded-[28px] border border-[#E6E2D6] bg-white p-7 shadow-lg shadow-[#1A2622]/6 sm:p-10">
        <div
          className="pointer-events-none absolute inset-0 opacity-95"
          style={{
            background: `radial-gradient(circle at 92% 12%, color-mix(in srgb, ${secondaryColor} 22%, transparent), transparent 48%), radial-gradient(circle at 8% 92%, color-mix(in srgb, ${primaryColor} 16%, transparent), transparent 52%)`,
          }}
          aria-hidden="true"
        />

        <div className="relative flex min-h-[300px] flex-col justify-between gap-8 sm:min-h-[360px]">
          <div className="flex items-center justify-between gap-4">
            <span className="text-qisir-primary font-display text-xs font-semibold tracking-[0.26em] uppercase">
              {siteName}
            </span>
            <svg
              viewBox="0 0 64 64"
              fill="none"
              className="h-11 w-11 shrink-0"
              aria-hidden="true"
            >
              <defs>
                <linearGradient
                  id="hero-card-q-grad"
                  x1="8"
                  y1="54"
                  x2="56"
                  y2="10"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor={primaryColor} />
                  <stop offset="100%" stopColor={secondaryColor} />
                </linearGradient>
              </defs>
              <path
                d="M49.5 19.8C45.3 12.1 36.7 8.1 27.9 9.7C16.2 11.8 8.4 23 10.6 34.7C12.7 46.4 24 54.1 35.7 52C46.2 50.1 53.5 40.6 53.2 30"
                stroke="url(#hero-card-q-grad)"
                strokeWidth="4.2"
                strokeLinecap="round"
              />
              <path
                d="M40.5 40.8L51.2 50.4"
                stroke="url(#hero-card-q-grad)"
                strokeWidth="3.8"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div>
            <p className="font-display text-3xl leading-tight font-light tracking-tight text-[#1A2622] sm:text-4xl">
              {tagline || 'Delicious fresh salads'}
            </p>
            <div className="bg-qisir-gradient mt-4 h-1 w-20 rounded-full" />
            {badgeSubtitle.trim() && (
              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#51635C]">
                {badgeSubtitle}
              </p>
            )}
          </div>

          {badgeText.trim() && (
            <div>
              <HalalBadge
                variant="default"
                label={badgeText}
                subtitle={badgeSubtitle}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function AboutVisualCard({
  imageUrl,
  highlightsEyebrow,
  highlightBlocks,
  siteName,
}: {
  imageUrl: string | null
  highlightsEyebrow: string
  highlightBlocks: HighlightBlock[]
  siteName: string
}) {
  const [imgError, setImgError] = useState(false)
  const showImage = Boolean(imageUrl && !imgError)

  if (showImage) {
    return (
      <div className="overflow-hidden rounded-[28px] border border-[#E6E2D6] bg-white p-2.5 shadow-md shadow-[#1A2622]/6">
        <div className="aspect-[4/3] overflow-hidden rounded-[20px] bg-[#FAF9F5]">
          <img
            src={imageUrl!}
            alt={`Uit de keuken van ${siteName}`}
            loading="lazy"
            className="h-full w-full object-cover"
            onError={() => setImgError(true)}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="relative overflow-hidden rounded-[28px] border border-[#E6E2D6] bg-[#FAF9F5] p-6 sm:p-8">
      <div
        className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-[#BFC849]/18 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-[#259B8A]/14 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative">
        {highlightsEyebrow.trim() && (
          <p className="text-qisir-primary text-xs font-semibold tracking-[0.2em] uppercase">
            {highlightsEyebrow}
          </p>
        )}
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {highlightBlocks.map((block, idx) => (
            <HighlightCardWrapper
              key={`${block.title}-${idx}`}
              link={block.link}
              className={`group block rounded-2xl border border-[#E6E2D6] bg-white p-4 transition-all ${
                block.link.trim()
                  ? 'hover:border-[#259B8A]/45 hover:shadow-sm'
                  : ''
              }`}
            >
              <span className="text-qisir-primary font-display text-xs font-semibold">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-1 font-display text-lg font-medium text-[#1A2622] group-hover:opacity-80">
                {block.title}
              </h3>
              {block.description.trim() && (
                <p className="mt-1 text-xs leading-relaxed text-[#51635C]">
                  {block.description}
                </p>
              )}
            </HighlightCardWrapper>
          ))}
        </div>
      </div>
    </div>
  )
}

export function HomePage() {
  const { settings, loading } = useSiteSettings()

  const instagramHref = normalizeExternalUrl(settings.instagram_url)
  const instagramHandle = formatInstagramHandle(settings.instagram_url)
  const whatsappHref = normalizeWhatsAppUrl(settings.whatsapp_url)

  useEffect(() => {
    document.title = `${settings.site_name} — ${settings.tagline || 'Verse Salades & Catering'}`
  }, [settings.site_name, settings.tagline])

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-8 pb-16 sm:pt-12 sm:pb-24 lg:pt-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Editorial Copy Column */}
            <div className="lg:col-span-6">
              {settings.hero_eyebrow.trim() && (
                <div className="flex items-center gap-3">
                  <span
                    className="bg-qisir-gradient inline-block h-[2px] w-9 rounded-full"
                    aria-hidden="true"
                  />
                  <span className="text-qisir-primary text-xs font-semibold tracking-[0.2em] uppercase">
                    {settings.hero_eyebrow}
                  </span>
                </div>
              )}

              {loading ? (
                <div className="mt-5 space-y-4" aria-busy="true">
                  <div className="qisir-skeleton h-12 w-5/6 rounded-xl" />
                  <div className="qisir-skeleton h-12 w-2/3 rounded-xl" />
                  <div className="qisir-skeleton mt-4 h-5 w-full rounded-lg" />
                  <div className="qisir-skeleton h-5 w-4/5 rounded-lg" />
                </div>
              ) : (
                <>
                  <h1 className="mt-5 font-display text-4xl leading-[1.12] font-light tracking-[-0.015em] text-[#1A2622] sm:text-5xl lg:text-[3.35rem]">
                    {settings.hero_title}
                  </h1>

                  {settings.hero_subtitle.trim() && (
                    <p className="mt-5 max-w-xl whitespace-pre-line text-base leading-relaxed text-[#51635C] sm:text-lg">
                      {settings.hero_subtitle}
                    </p>
                  )}
                </>
              )}

              {/* Primary & Secondary Actions */}
              <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  to="/menu"
                  id="hero-cta-menu"
                  className="btn-qisir-primary inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-full px-7 py-3 text-base font-semibold"
                >
                  <span>{settings.hero_cta_text || 'Bekijk de menukaart'}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                {instagramHref && (
                  <a
                    href={instagramHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    id="hero-cta-instagram"
                    className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full border border-[#D8D3C5] bg-white px-6 py-3 text-base font-semibold text-[#1A2622] transition-all hover:border-[#259B8A]"
                  >
                    <InstagramIcon className="text-qisir-primary h-4 w-4" />
                    <span>Volg {instagramHandle}</span>
                  </a>
                )}
              </div>
            </div>

            {/* Dynamic Hero Image OR Clean Typographic Card */}
            <div className="lg:col-span-6">
              <HeroVisualCard
                key={settings.hero_image_url ?? 'no-hero-img'}
                imageUrl={settings.hero_image_url}
                badgeText={settings.hero_badge}
                badgeSubtitle={settings.hero_badge_subtitle}
                siteName={settings.site_name}
                tagline={settings.tagline}
                primaryColor={settings.primary_color}
                secondaryColor={settings.secondary_color}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Over Ons Section (dynamic from site_settings) */}
      <section
        id="over-qisir"
        aria-labelledby="over-qisir-titel"
        className="border-y border-[#E6E2D6]/80 bg-white py-16 sm:py-22"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              {settings.about_eyebrow.trim() && (
                <p className="text-qisir-primary text-xs font-semibold tracking-[0.2em] uppercase">
                  {settings.about_eyebrow}
                </p>
              )}
              <h2
                id="over-qisir-titel"
                className="mt-2 font-display text-3xl font-normal tracking-tight text-[#1A2622] sm:text-4xl"
              >
                {settings.about_title}
              </h2>

              {settings.about_text.trim() && (
                <div className="mt-5 space-y-4 whitespace-pre-line text-base leading-relaxed text-[#51635C]">
                  {settings.about_text}
                </div>
              )}

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/menu"
                  className="text-qisir-primary inline-flex items-center gap-2 text-sm font-semibold transition-opacity hover:opacity-80"
                >
                  <UtensilsCrossed className="h-4 w-4" aria-hidden="true" />
                  <span>Ontdek de menukaart</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <span className="h-4 w-px bg-[#E6E2D6]" aria-hidden="true" />

                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#1A2622] transition-opacity hover:opacity-75"
                >
                  <Mail
                    className="text-qisir-primary h-4 w-4"
                    aria-hidden="true"
                  />
                  <span>Catering of vraag? Neem contact op</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <AboutVisualCard
                key={settings.about_image_url ?? 'no-about-img'}
                imageUrl={settings.about_image_url}
                highlightsEyebrow={settings.highlights_eyebrow}
                highlightBlocks={settings.highlight_blocks}
                siteName={settings.site_name}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Highlight Blocks Bar (shown underneath when an About photo IS uploaded) */}
      {settings.about_image_url && settings.highlight_blocks.length > 0 && (
        <section aria-labelledby="assortiment-titel" className="pt-16 pb-2">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-qisir-primary text-xs font-semibold tracking-[0.2em] uppercase">
                  {settings.highlights_eyebrow || 'Ons assortiment'}
                </p>
                <h2
                  id="assortiment-titel"
                  className="mt-1 font-display text-3xl font-normal text-[#1A2622]"
                >
                  Vers uit onze keuken
                </h2>
              </div>
              <Link
                to="/menu"
                className="text-qisir-primary inline-flex items-center gap-1.5 text-sm font-semibold hover:opacity-80"
              >
                <span>Volledige menukaart</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {settings.highlight_blocks.map((block, idx) => (
                <HighlightCardWrapper
                  key={`${block.title}-${idx}`}
                  link={block.link}
                  className={`qisir-card group block rounded-3xl p-5 ${
                    block.link.trim() ? 'qisir-card-hover' : ''
                  }`}
                >
                  <span className="text-qisir-primary font-display text-xs font-semibold">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="mt-2 font-display text-xl font-normal text-[#1A2622]">
                    {block.title}
                  </h3>
                  {block.description.trim() && (
                    <p className="mt-1.5 text-sm leading-relaxed text-[#51635C]">
                      {block.description}
                    </p>
                  )}
                  {block.link.trim() && (
                    <span className="text-qisir-primary mt-4 inline-flex items-center gap-1 text-xs font-semibold">
                      <span>Bekijken</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  )}
                </HighlightCardWrapper>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Praktische Informatie */}
      <section
        id="praktische-info"
        aria-labelledby="info-titel"
        className="pt-16 pb-6 sm:pt-20 sm:pb-12"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-qisir-primary text-xs font-semibold tracking-[0.2em] uppercase">
              Praktische info
            </p>
            <h2
              id="info-titel"
              className="mt-2 font-display text-3xl font-normal text-[#1A2622] sm:text-4xl"
            >
              Openingstijden, locatie &amp; contact
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {/* Openingstijden */}
            <div className="qisir-card rounded-3xl p-6 sm:p-7">
              <div className="flex items-center gap-3">
                <span className="bg-qisir-gradient-soft text-qisir-primary flex h-10 w-10 items-center justify-center rounded-xl">
                  <Clock className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="font-display text-xl font-medium text-[#1A2622]">
                  Openingstijden
                </h3>
              </div>

              {settings.opening_hours.length > 0 ? (
                <dl className="mt-5 space-y-2.5 text-sm">
                  {settings.opening_hours.map((row, idx) => (
                    <div
                      key={`${row.day}-${idx}`}
                      className="flex items-baseline justify-between gap-4 border-b border-[#F2EFE6] pb-2 last:border-b-0 last:pb-0"
                    >
                      <dt className="text-[#51635C]">{row.day}</dt>
                      <dd className="tabular-price shrink-0 text-right font-semibold text-[#1A2622]">
                        {row.hours}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="mt-5 text-sm text-[#51635C]">
                  Openingstijden volgen binnenkort.
                </p>
              )}
            </div>

            {/* Locatie */}
            <div className="qisir-card rounded-3xl p-6 sm:p-7">
              <div className="flex items-center gap-3">
                <span className="bg-qisir-gradient-soft text-qisir-primary flex h-10 w-10 items-center justify-center rounded-xl">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="font-display text-xl font-medium text-[#1A2622]">
                  Locatie
                </h3>
              </div>

              <address className="mt-5 whitespace-pre-line text-sm leading-relaxed not-italic text-[#51635C]">
                {settings.address.trim() || 'Amsterdam'}
              </address>
            </div>

            {/* Contact, WhatsApp & Instagram (zonder openbaar e-mailadres tegen spam) */}
            <div className="qisir-card flex flex-col justify-between rounded-3xl p-6 sm:p-7">
              <div>
                <div className="flex items-center gap-3">
                  <span className="bg-qisir-gradient-soft text-qisir-primary flex h-10 w-10 items-center justify-center rounded-xl">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-xl font-medium text-[#1A2622]">
                    Contact &amp; Catering
                  </h3>
                </div>

                <ul className="mt-5 space-y-3 text-sm text-[#51635C]">
                  {settings.phone.trim() && (
                    <li>
                      <a
                        href={`tel:${settings.phone.replace(/[^+\d]/g, '')}`}
                        className="flex items-center gap-2.5 font-medium text-[#1A2622] transition-opacity hover:opacity-75"
                      >
                        <Phone
                          className="text-qisir-primary h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{settings.phone}</span>
                      </a>
                    </li>
                  )}

                  {whatsappHref && (
                    <li>
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2.5 font-medium text-[#1A2622] transition-opacity hover:opacity-75"
                      >
                        <MessageCircle
                          className="text-qisir-primary h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span>Stuur een WhatsApp-bericht</span>
                      </a>
                    </li>
                  )}

                  {instagramHref && (
                    <li>
                      <a
                        href={instagramHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2.5 font-medium text-[#1A2622] transition-opacity hover:opacity-75"
                      >
                        <InstagramIcon className="text-qisir-primary h-4 w-4" />
                        <span>{instagramHandle}</span>
                      </a>
                    </li>
                  )}
                </ul>
              </div>

              <div className="mt-6 border-t border-[#F2EFE6] pt-4">
                <Link
                  to="/contact"
                  id="home-contact-cta"
                  className="text-qisir-primary inline-flex items-center gap-1.5 text-sm font-semibold hover:opacity-80"
                >
                  <span>Stuur ons een bericht</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
