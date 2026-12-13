import { useState } from 'react'
import { AlertCircle } from 'lucide-react'
import type { Dish } from '../../types/dish'
import { formatPriceCents } from '../../lib/format'
import { DishImagePlaceholder } from '../DishImagePlaceholder'

interface DishCardProps {
  dish: Dish
}

export function DishCard({ dish }: DishCardProps) {
  const [imageError, setImageError] = useState(false)
  const hasValidImage = Boolean(dish.image_url && !imageError)
  const unavailable = !dish.is_available
  const allergens = Array.isArray(dish.allergens) ? dish.allergens : []

  return (
    <article
      className={`qisir-card group flex flex-col overflow-hidden rounded-3xl transition-all duration-200 ${
        unavailable
          ? 'opacity-65 grayscale-[30%]'
          : 'qisir-card-hover'
      }`}
      aria-label={`${dish.name}, ${formatPriceCents(dish.price_cents)}${
        unavailable ? ', momenteel niet beschikbaar' : ''
      }`}
    >
      {/* Dish Photo or Calm QISIR Placeholder */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F4F2E8]">
        {hasValidImage ? (
          <img
            src={dish.image_url!}
            alt={dish.name}
            loading="lazy"
            onError={() => setImageError(true)}
            className={`h-full w-full object-cover transition-transform duration-500 ease-out ${
              unavailable ? 'opacity-80' : 'group-hover:scale-[1.03]'
            }`}
          />
        ) : (
          <DishImagePlaceholder dishName={dish.name} />
        )}

        {unavailable && (
          <div className="absolute inset-0 flex items-end bg-[#1A2622]/25 p-3.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1A2622]/90 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm backdrop-blur-xs">
              <AlertCircle className="h-3.5 w-3.5 text-[#BFC849]" aria-hidden="true" />
              <span>Momenteel niet beschikbaar</span>
            </span>
          </div>
        )}
      </div>

      {/* Dish Info */}
      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-xl leading-snug font-medium text-[#1A2622]">
              {dish.name}
            </h3>
            <span className="tabular-price shrink-0 rounded-full bg-[#FAF9F5] px-3 py-1 text-sm font-bold text-[#1A2622] ring-1 ring-[#E6E2D6]">
              {formatPriceCents(dish.price_cents)}
            </span>
          </div>

          {dish.description && (
            <p className="mt-2.5 text-sm leading-relaxed text-[#51635C]">
              {dish.description}
            </p>
          )}
        </div>

        {/* Allergen Labels */}
        <div className="mt-4 pt-3.5 border-t border-[#F2EFE6]">
          {allergens.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[0.7rem] font-semibold tracking-wider text-[#51635C] uppercase">
                Allergenen:
              </span>
              {allergens.map((allergen) => (
                <span
                  key={allergen}
                  className="inline-flex items-center rounded-full border border-[#E6E2D6] bg-[#FAF9F5] px-2.5 py-0.5 text-xs font-medium text-[#1A2622]"
                >
                  {allergen}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs font-medium text-[#259B8A]">
              Bevat geen van de 11 vermelde allergenen
            </p>
          )}
        </div>
      </div>
    </article>
  )
}
