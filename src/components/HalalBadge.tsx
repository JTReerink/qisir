import { CheckCircle2, Leaf } from 'lucide-react'

interface HalalBadgeProps {
  variant?: 'default' | 'compact' | 'overlay'
  className?: string
}

export function HalalBadge({ variant = 'default', className = '' }: HalalBadgeProps) {
  if (variant === 'compact') {
    return (
      <div
        className={`inline-flex items-center gap-2 rounded-full border border-[#259B8A]/25 bg-white px-3.5 py-1.5 shadow-xs ${className}`}
      >
        <span className="bg-qisir-gradient flex h-5 w-5 items-center justify-center rounded-full text-white">
          <Leaf className="h-3 w-3" aria-hidden="true" />
        </span>
        <span className="text-xs font-semibold tracking-wide text-[#1A2622]">
          100% Halal &amp; Dagvers
        </span>
      </div>
    )
  }

  if (variant === 'overlay') {
    return (
      <div
        className={`inline-flex items-center gap-3 rounded-2xl border border-white/80 bg-white/95 px-4 py-3 shadow-lg shadow-[#1A2622]/10 backdrop-blur-md ${className}`}
      >
        <span className="bg-qisir-gradient flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-sm">
          <Leaf className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="leading-tight">
          <div className="flex items-center gap-1.5 text-sm font-semibold text-[#1A2622]">
            <span>100% Halal &amp; Dagvers</span>
            <CheckCircle2 className="h-4 w-4 text-[#259B8A]" aria-hidden="true" />
          </div>
          <p className="mt-0.5 text-xs text-[#51635C]">
            Elke ochtend vers bereid in Amsterdam
          </p>
        </div>
      </div>
    )
  }

  return (
    <div
      className={`inline-flex items-center gap-3 rounded-2xl border border-[#259B8A]/20 bg-white px-4 py-2.5 shadow-xs ${className}`}
    >
      <span className="bg-qisir-gradient flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white">
        <Leaf className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="leading-tight">
        <span className="block text-sm font-semibold text-[#1A2622]">
          100% Halal &amp; Dagvers
        </span>
        <span className="block text-xs text-[#51635C]">
          Huisgemaakt in onze eigen keuken
        </span>
      </div>
    </div>
  )
}
