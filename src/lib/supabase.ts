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
export const SITE_IMAGES_BUCKET = 'site-images'

/**
 * Extracts the storage object path inside a specific bucket from a Supabase URL.
 * Returns null if the URL does not point to that bucket.
 */
export function extractStoragePathFromBucket(
  bucket: string,
  imageUrl: string | null | undefined
): string | null {
  if (!imageUrl) return null

  const markers = [
    `/storage/v1/object/public/${bucket}/`,
    `/storage/v1/object/authenticated/${bucket}/`,
    `/storage/v1/object/sign/${bucket}/`,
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

export function extractStoragePathFromUrl(
  imageUrl: string | null | undefined
): string | null {
  return extractStoragePathFromBucket(DISH_IMAGES_BUCKET, imageUrl)
}

/**
 * Uploads an image file to the given Supabase Storage bucket and returns
 * its public URL and object storage path.
 */
export async function uploadImageToBucket(
  bucket: string,
  file: File,
  folder: string
): Promise<{
  publicUrl: string
  storagePath: string
}> {
  if (!supabase) {
    throw new Error('Supabase is nog niet geconfigureerd.')
  }

  const ext =
    file.type === 'image/svg+xml'
      ? 'svg'
      : file.type === 'image/png'
        ? 'png'
        : file.type === 'image/webp'
          ? 'webp'
          : 'jpg'
  const uniqueId =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`

  const storagePath = `${folder}/${Date.now()}-${uniqueId}.${ext}`

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(storagePath, file, {
      contentType: file.type || 'image/webp',
      cacheControl: '31536000',
      upsert: false,
    })

  if (uploadError) {
    throw new Error(`Foto uploaden is mislukt: ${uploadError.message}`)
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(storagePath)

  return {
    publicUrl: data.publicUrl,
    storagePath,
  }
}

/**
 * Deletes an image object from a Supabase Storage bucket if the URL belongs to it.
 */
export async function deleteImageFromBucket(
  bucket: string,
  imageUrl: string | null | undefined
): Promise<void> {
  if (!supabase) return

  const storagePath = extractStoragePathFromBucket(bucket, imageUrl)
  if (!storagePath) return

  const { error } = await supabase.storage.from(bucket).remove([storagePath])

  if (error) {
    console.warn(
      `Kon oude afbeelding niet uit bucket ${bucket} verwijderen:`,
      error.message
    )
  }
}

export function uploadDishImage(file: File) {
  return uploadImageToBucket(DISH_IMAGES_BUCKET, file, 'dishes')
}

export function deleteDishImageFromStorage(
  imageUrl: string | null | undefined
) {
  return deleteImageFromBucket(DISH_IMAGES_BUCKET, imageUrl)
}

export function uploadSiteImage(
  file: File,
  prefix: 'hero' | 'about' | 'logo' | 'favicon' | 'page'
) {
  return uploadImageToBucket(SITE_IMAGES_BUCKET, file, prefix)
}

export function deleteSiteImageFromStorage(
  imageUrl: string | null | undefined
) {
  return deleteImageFromBucket(SITE_IMAGES_BUCKET, imageUrl)
}
