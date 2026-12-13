import { useEffect, useState } from 'react'
import { useSiteSettings } from '../context/siteSettingsStore'
import { normalizeExternalUrl } from '../types/siteSettings'

function ComingSoonLogo({
  logoUrl,
  siteName,
  primaryColor,
  secondaryColor,
}: {
  logoUrl: string | null
  siteName: string
  primaryColor: string
  secondaryColor: string
}) {
  const src = logoUrl || '/logo.png'
  const [status, setStatus] = useState<'loading' | 'loaded' | 'fallback'>(
    'loading'
  )

  const parts = (siteName.trim() || 'QISIR Amsterdam').split(/\s+/)
  const mainWord = parts[0] || 'QISIR'
  const subWord = parts.slice(1).join(' ')

  return (
    <div className="flex flex-col items-center justify-center">
      {status !== 'fallback' && (
        <img
          src={src}
          alt={siteName || 'QISIR Amsterdam'}
          fetchPriority="high"
          className={`h-32 w-auto max-w-[280px] object-contain sm:h-40 sm:max-w-[340px] md:h-44 ${
            status === 'loaded' ? 'block' : 'hidden'
          }`}
          onLoad={(e) => {
            if (e.currentTarget.naturalWidth > 0) {
              setStatus('loaded')
            } else {
              setStatus('fallback')
            }
          }}
          onError={() => setStatus('fallback')}
        />
      )}

      {status !== 'loaded' && (
        <div
          className="flex flex-col items-center"
          aria-label={siteName || 'QISIR Amsterdam'}
        >
          <svg
            viewBox="0 0 80 80"
            fill="none"
            className="h-24 w-24 sm:h-28 sm:w-28"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id="cs-logo-grad"
                x1="10"
                y1="68"
                x2="70"
                y2="12"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor={primaryColor} />
                <stop offset="100%" stopColor={secondaryColor} />
              </linearGradient>
            </defs>
            <path
              d="M62 24.8C56.8 15.1 46 10.1 35 12.1C20.3 14.8 10.5 28.8 13.3 43.4C16 58 30.1 67.6 44.7 64.9C57.8 62.5 67 50.7 66.6 37.5"
              stroke="url(#cs-logo-grad)"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M50.5 51L64 63"
              stroke="url(#cs-logo-grad)"
              strokeWidth="4.6"
              strokeLinecap="round"
            />
            <path
              d="M31.5 46.5C31.5 37.2 38.2 31 47.6 30.9C47.4 40.3 41.2 46.8 31.5 46.5Z"
              fill="url(#cs-logo-grad)"
              opacity="0.22"
            />
            <path
              d="M31.5 46.5C36.4 42 40.8 37.6 45.4 33"
              stroke={primaryColor}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
          <span
            className="mt-4 font-display text-3xl font-light tracking-[0.28em] sm:text-4xl"
            style={{ color: primaryColor }}
          >
            {mainWord}
          </span>
          {subWord && (
            <span
              className="mt-1 text-xs font-medium tracking-[0.32em] uppercase opacity-85"
              style={{ color: primaryColor }}
            >
              {subWord}
            </span>
          )}
        </div>
      )}
    </div>
  )
}

export function ComingSoonPage() {
  const { settings } = useSiteSettings()

  const primaryColor = settings.primary_color || '#259B8A'
  const secondaryColor = settings.secondary_color || '#BFC849'

  const tagline = settings.coming_soon_tagline.trim()
  const locationLabel = settings.coming_soon_location_label.trim()
  const locationText = settings.coming_soon_location_text.trim()
  const boxText = settings.coming_soon_box_text.trim()
  const instagramHref = normalizeExternalUrl(settings.instagram_url)
  const emailAddress = settings.public_email.trim()

  useEffect(() => {
    document.title = `${settings.site_name} — Opening Soon`

    const themeMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"]'
    )
    if (themeMeta) {
      themeMeta.content = '#FAF9F5'
    }

    return () => {
      if (themeMeta) {
        themeMeta.content = primaryColor
      }
    }
  }, [settings.site_name, primaryColor])

  return (
    <main
      id="coming-soon-page"
      className="min-h-viewport flex flex-col items-center justify-center bg-[#FAF9F5] px-6 pt-8 pb-14 text-center sm:py-12"
      style={{ color: primaryColor }}
    >
      {/* Accessible single H1 */}
      <h1 className="sr-only">{settings.site_name}</h1>

      <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-8 sm:gap-9">
        {/* 1. Large Crisp QISIR Logo (+ optional Tagline) */}
        <div className="flex flex-col items-center">
          <ComingSoonLogo
            key={settings.logo_url ?? 'default-logo'}
            logoUrl={settings.logo_url}
            siteName={settings.site_name}
            primaryColor={primaryColor}
            secondaryColor={secondaryColor}
          />

          {tagline && (
            <p
              id="coming-soon-tagline"
              className="mt-5 font-display text-base font-normal tracking-[0.06em] sm:text-lg"
              style={{ color: primaryColor }}
            >
              {tagline}
            </p>
          )}
        </div>

        {/* 2. Optional Compact Location Block */}
        {(locationLabel || locationText) && (
          <div id="coming-soon-location" className="space-y-1">
            {locationLabel && (
              <p
                className="text-sm font-bold tracking-[0.04em] sm:text-base"
                style={{ color: primaryColor }}
              >
                {locationLabel}
              </p>
            )}
            {locationText && (
              <p
                className="whitespace-pre-line text-sm font-normal tracking-[0.03em] sm:text-base"
                style={{ color: primaryColor }}
              >
                {locationText}
              </p>
            )}
          </div>
        )}

        {/* 3. Main Centered Text in QISIR green (no box or border) */}
        {boxText && (
          <p
            id="coming-soon-box"
            className="max-w-md whitespace-pre-line font-display text-lg leading-relaxed font-normal tracking-[0.02em] text-balance sm:text-xl"
            style={{ color: primaryColor }}
          >
            {boxText}
          </p>
        )}

        {/* 4. Bottom Plain Text Links (NO borders, frames, or boxes) */}
        {(instagramHref || emailAddress) && (
          <nav
            aria-label="Contact en sociale media"
            className="flex flex-col items-center gap-3"
          >
            {instagramHref && (
              <a
                id="coming-soon-instagram-link"
                href={instagramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-sm font-medium tracking-[0.04em] underline-offset-4 transition-all duration-200 hover:-translate-y-0.5 hover:underline hover:opacity-75 sm:text-base"
                style={{ color: primaryColor }}
              >
                follow us on instagram
              </a>
            )}

            {emailAddress && (
              <a
                id="coming-soon-email-link"
                href={`mailto:${emailAddress}`}
                className="inline-block text-sm font-medium tracking-[0.04em] underline-offset-4 transition-all duration-200 hover:-translate-y-0.5 hover:underline hover:opacity-75 sm:text-base"
                style={{ color: primaryColor }}
              >
                {emailAddress}
              </a>
            )}
          </nav>
        )}
      </div>
    </main>
  )
}
