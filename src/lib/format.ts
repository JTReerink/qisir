/**
 * Format integer euro cents (e.g. 1250) to Dutch display format: "€ 12,50"
 */
export function formatPriceCents(priceCents: number): string {
  const safeCents = Number.isFinite(priceCents) ? priceCents : 0
  const euros = safeCents / 100
  const formatted = new Intl.NumberFormat('nl-NL', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(euros)

  return `€\u00A0${formatted}`
}

/**
 * Convert integer cents (e.g. 1250) to an editable Dutch price string ("12,50")
 */
export function centsToEuroInput(priceCents: number): string {
  const safeCents = Number.isFinite(priceCents) ? priceCents : 0
  return (safeCents / 100).toFixed(2).replace('.', ',')
}

/**
 * Parse a user-entered Euro amount (supports comma or dot, optional € sign)
 * into integer cents. Returns null if invalid.
 */
export function parseEuroInputToCents(rawInput: string): number | null {
  const cleaned = rawInput.trim().replace(/^€\s*/, '').replace(/\s+/g, '')
  if (!cleaned) return null

  // Disallow negative numbers or invalid characters
  if (!/^\d+([.,]\d{1,2})?$/.test(cleaned)) {
    return null
  }

  const normalized = cleaned.replace(',', '.')
  const parsed = Number.parseFloat(normalized)
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > 100000) {
    return null
  }

  return Math.round(parsed * 100)
}

/**
 * Format bytes into human-readable Dutch KB/MB text
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  const kb = bytes / 1024
  if (kb < 1024) {
    return `${Math.round(kb)} KB`
  }
  const mb = kb / 1024
  return `${mb.toFixed(1).replace('.', ',')} MB`
}
