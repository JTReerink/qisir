import { useState } from 'react'

interface QisirLogoProps {
  variant?: 'header' | 'footer'
  className?: string
}

/**
 * Loads `/logo.png` from `public/` and gracefully renders a custom QISIR
 * brushstroke SVG emblem + wordmark fallback until `/logo.png` is present.
 */
export function QisirLogo({ variant = 'header', className = '' }: QisirLogoProps) {
  const [logoStatus, setLogoStatus] = useState<'loading' | 'loaded' | 'fallback'>('loading')

  const imgHeight = variant === 'header' ? 'h-11 sm:h-12' : 'h-12 sm:h-14'
  const emblemSize = variant === 'header' ? 'h-10 w-10 sm:h-11 sm:w-11' : 'h-11 w-11'

  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      {logoStatus !== 'fallback' && (
        <img
          src="/logo.png"
          alt="QISIR Amsterdam"
          className={`${imgHeight} w-auto object-contain ${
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
        <span className="inline-flex items-center gap-2.5" aria-label="QISIR Amsterdam">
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
                <stop offset="0%" stopColor="#259B8A" />
                <stop offset="55%" stopColor="#6BB069" />
                <stop offset="100%" stopColor="#BFC849" />
              </linearGradient>
            </defs>
            {/* Organic brushstroke ring inspired by QISIR's round logo */}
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
            {/* Delicate fresh leaf silhouette inside the Q */}
            <path
              d="M25.5 36.5C25.5 29.2 30.8 24.3 38.2 24.2C38.1 31.6 33.2 36.8 25.5 36.5Z"
              fill={`url(#qisir-brush-${variant})`}
              opacity="0.22"
            />
            <path
              d="M25.5 36.5C29.4 33 32.8 29.5 36.5 25.8"
              stroke="#259B8A"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>

          <span className="flex flex-col leading-none">
            <span className="font-display text-[1.45rem] font-normal tracking-[0.22em] text-[#1A2622]">
              QISIR
            </span>
            <span className="mt-1 text-[0.65rem] font-medium uppercase tracking-[0.26em] text-[#259B8A]">
              Amsterdam
            </span>
          </span>
        </span>
      )}
    </span>
  )
}
