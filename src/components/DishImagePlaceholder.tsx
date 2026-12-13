interface DishImagePlaceholderProps {
  dishName?: string
  compact?: boolean
  className?: string
}

/**
 * Calm QISIR-branded visual placeholder displayed when a dish has no image_url
 * or an image fails to load.
 */
export function DishImagePlaceholder({
  dishName,
  compact = false,
  className = '',
}: DishImagePlaceholderProps) {
  return (
    <div
      className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#F4F2E8] via-[#F7F6EE] to-[#ECF3EA] text-[#259B8A] ${className}`}
      role="img"
      aria-label={dishName ? `Geen foto beschikbaar voor ${dishName}` : 'QISIR gerecht'}
    >
      {/* Subtle organic botanical circles in QISIR tones */}
      <div
        className="pointer-events-none absolute -top-10 -right-10 h-36 w-36 rounded-full bg-[#BFC849]/15 blur-2xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-12 -left-10 h-36 w-36 rounded-full bg-[#259B8A]/12 blur-2xl"
        aria-hidden="true"
      />

      <svg
        viewBox="0 0 80 80"
        fill="none"
        className={compact ? 'h-9 w-9 opacity-80' : 'h-14 w-14 opacity-85'}
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id="placeholder-ring-grad"
            x1="10"
            y1="66"
            x2="68"
            y2="14"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#259B8A" />
            <stop offset="100%" stopColor="#BFC849" />
          </linearGradient>
        </defs>
        <path
          d="M61 25.5C56 15.8 45.2 10.6 34.4 12.6C19.8 15.3 10.2 29.4 13 44C15.8 58.6 30 68.1 44.6 65.3C57.6 62.8 66.8 51.1 66.4 37.9"
          stroke="url(#placeholder-ring-grad)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M50 51L62.5 62"
          stroke="url(#placeholder-ring-grad)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M31.5 47.5C31.5 37.5 38.5 31 48.5 31C48.3 41 41.5 47.8 31.5 47.5Z"
          fill="url(#placeholder-ring-grad)"
          opacity="0.22"
        />
        <path
          d="M31.5 47.5C36.6 42.6 41 38.2 46 33.4"
          stroke="#259B8A"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

      {!compact && (
        <span className="mt-2.5 font-display text-xs font-medium tracking-[0.26em] text-[#259B8A]/75 uppercase">
          QISIR · Dagvers
        </span>
      )}
    </div>
  )
}
