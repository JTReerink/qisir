import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim()
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim()

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null

export const DISH_IMAGES_BUCKET = 'dish-images'

/**
 * Extracts the storage object path inside the `dish-images` bucket from a
 * Supabase public URL. Returns null if the URL does not point to this bucket.
 */
export function extractStoragePathFromUrl(
  imageUrl: string | null | undefined
): string | null {
  if (!imageUrl) return null

  const markers = [
    `/storage/v1/object/public/${DISH_IMAGES_BUCKET}/`,
    `/storage/v1/object/authenticated/${DISH_IMAGES_BUCKET}/`,
    `/storage/v1/object/sign/${DISH_IMAGES_BUCKET}/`,
  ]

  for (const marker of markers) {
    const idx = imageUrl.indexOf(marker)
    if (idx !== -1) {
      const rawPath = imageUrl.slice(idx + marker.length).split('?')[0]
      if (!rawPath) return null
      try {
        return decodeURIComponent(rawPath)
      } catch {
        return rawPath
      }
    }
  }

  return null
}

/**
 * Uploads a compressed dish image to Supabase Storage bucket `dish-images`
 * and returns both its public URL and object storage path.
 */
export async function uploadDishImage(file: File): Promise<{
  publicUrl: string
  storagePath: string
}> {
  if (!supabase) {
    throw new Error('Supabase is nog niet geconfigureerd.')
  }

  const ext = file.type === 'image/webp' ? 'webp' : 'jpg'
  const uniqueId =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`

  const storagePath = `dishes/${Date.now()}-${uniqueId}.${ext}`

  const { error: uploadError } = await supabase.storage
    .from(DISH_IMAGES_BUCKET)
    .upload(storagePath, file, {
      contentType: file.type || 'image/webp',
      cacheControl: '31536000',
      upsert: false,
    })

  if (uploadError) {
    throw new Error(
      `Foto uploaden is mislukt: ${uploadError.message}`
    )
  }

  const { data } = supabase.storage
    .from(DISH_IMAGES_BUCKET)
    .getPublicUrl(storagePath)

  return {
    publicUrl: data.publicUrl,
    storagePath,
  }
}

/**
 * Deletes an existing dish photo from the `dish-images` bucket if the URL
 * belongs to that bucket. Safe no-op for external or local fallback URLs.
 */
export async function deleteDishImageFromStorage(
  imageUrl: string | null | undefined
): Promise<void> {
  if (!supabase) return

  const storagePath = extractStoragePathFromUrl(imageUrl)
  if (!storagePath) return

  const { error } = await supabase.storage
    .from(DISH_IMAGES_BUCKET)
    .remove([storagePath])

  if (error) {
    // Log warning without crashing primary workflow if cleanup fails
    console.warn('Kon oude gerechtfoto niet uit storage verwijderen:', error.message)
  }
}
