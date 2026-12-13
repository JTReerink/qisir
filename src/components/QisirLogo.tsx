import { useState } from 'react'
import { useSiteSettings } from '../context/siteSettingsStore'

interface QisirLogoProps {
  variant?: 'header' | 'footer'
  className?: string
}

/**
 * Displays the CMS-uploaded logo (`site_settings.logo_url`), falling back to
 * `/logo.png` in `public/` and finally a clean QISIR brushstroke SVG wordmark
 * styled with the live brand colors.
 */
export function QisirLogo({ variant = 'header', className = '' }: QisirLogoProps) {
  const { settings } = useSiteSettings()
  const activeSrc = settings.logo_url || '/logo.png'

  return (
    <QisirLogoImage
      key={activeSrc}
      src={activeSrc}
      siteName={settings.site_name}
      primaryColor={settings.primary_color}
      secondaryColor={settings.secondary_color}
      variant={variant}
      className={className}
    />
  )
}

interface QisirLogoImageProps {
  src: string
  siteName: string
  primaryColor: string
  secondaryColor: string
  variant: 'header' | 'footer'
  className: string
}

function QisirLogoImage({
  src,
  siteName,
  primaryColor,
  secondaryColor,
  variant,
  className,
}: QisirLogoImageProps) {
  const [logoStatus, setLogoStatus] = useState<'loading' | 'loaded' | 'fallback'>(
    'loading'
  )

  const imgHeight = variant === 'header' ? 'h-11 sm:h-12' : 'h-12 sm:h-14'
  const emblemSize = variant === 'header' ? 'h-10 w-10 sm:h-11 sm:w-11' : 'h-11 w-11'

  const parts = (siteName.trim() || 'QISIR Amsterdam').split(/\s+/)
  const mainWord = parts[0] || 'QISIR'
  const subWord = parts.slice(1).join(' ')

  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      {logoStatus !== 'fallback' && (
        <img
          src={src}
          alt={siteName || 'QISIR Amsterdam'}
          className={`${imgHeight} max-w-[200px] w-auto object-contain ${
            logoStatus === 'loaded' ? 'block' : 'hidden'
          }`}
          onLoad={(e) => {
            if (e.currentTarget.naturalWidth > 0) {
              setLogoStatus('loaded')
            } else {
              setLogoStatus('fallback')
            }
          }}
          onError={() => setLogoStatus('fallback')}
        />
      )}

      {logoStatus !== 'loaded' && (
        <span
          className="inline-flex items-center gap-2.5"
          aria-label={siteName || 'QISIR Amsterdam'}
        >
          <svg
            viewBox="0 0 64 64"
            fill="none"
            className={`${emblemSize} shrink-0`}
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id={`qisir-brush-${variant}`}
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
              stroke={`url(#qisir-brush-${variant})`}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <path
              d="M17.5 24.5C20.2 18.2 26.8 14.3 33.8 14.9"
              stroke={`url(#qisir-brush-${variant})`}
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity="0.55"
            />
            <path
              d="M40.5 40.8L51.2 50.4"
              stroke={`url(#qisir-brush-${variant})`}
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <path
              d="M25.5 36.5C25.5 29.2 30.8 24.3 38.2 24.2C38.1 31.6 33.2 36.8 25.5 36.5Z"
              fill={`url(#qisir-brush-${variant})`}
              opacity="0.22"
            />
            <path
              d="M25.5 36.5C29.4 33 32.8 29.5 36.5 25.8"
              stroke={primaryColor}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>

          <span className="flex flex-col leading-none">
            <span className="font-display text-[1.45rem] font-normal tracking-[0.22em] text-[#1A2622]">
              {mainWord}
            </span>
            {subWord && (
              <span
                className="mt-1 text-[0.65rem] font-medium uppercase tracking-[0.26em]"
                style={{ color: primaryColor }}
              >
                {subWord}
              </span>
            )}
          </span>
        </span>
      )}
    </span>
  )
}
