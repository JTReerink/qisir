import { AlertTriangle, Loader2, Trash2, X } from 'lucide-react'
import type { Dish } from '../../types/dish'

interface DeleteConfirmModalProps {
  dish: Dish | null
  deleting: boolean
  onCancel: () => void
  onConfirm: () => void
}

export function DeleteConfirmModal({
  dish,
  deleting,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  if (!dish) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1A2622]/55 p-4 backdrop-blur-xs sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      <div className="w-full max-w-md rounded-3xl border border-[#E6E2D6] bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            aria-label="Sluiten"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#51635C] hover:bg-[#FAF9F5]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <h2
          id="delete-modal-title"
          className="mt-4 font-display text-2xl font-medium text-[#1A2622]"
        >
          Gerecht verwijderen?
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#51635C]">
          Weet je zeker dat je{' '}
          <strong className="font-semibold text-[#1A2622]">{dish.name}</strong> wilt
          verwijderen? Het gerecht en de bijbehorende foto worden definitief gewist.
        </p>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            className="min-h-[48px] rounded-2xl border border-[#D8D3C5] bg-white px-5 py-2.5 text-sm font-semibold text-[#1A2622] transition-colors hover:bg-[#FAF9F5] disabled:opacity-50"
          >
            Annuleren
          </button>
          <button
            type="button"
            id="confirm-delete-dish-btn"
            onClick={onConfirm}
            disabled={deleting}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-60"
          >
            {deleting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Verwijderen...</span>
              </>
            ) : (
              <>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Definitief verwijderen</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
