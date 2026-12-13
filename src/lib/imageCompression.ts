export interface CompressedImageResult {
  file: File
  previewUrl: string
  width: number
  height: number
  originalSize: number
  compressedSize: number
  mimeType: 'image/webp' | 'image/jpeg'
}

const MAX_WIDTH = 1200
const MAX_HEIGHT = 1600
const TARGET_MAX_BYTES = 155 * 1024 // ~150 KB target

function detectWebPSupport(): boolean {
  try {
    const canvas = document.createElement('canvas')
    canvas.width = 1
    canvas.height = 1
    return canvas.toDataURL('image/webp').startsWith('data:image/webp')
  } catch {
    return false
  }
}

function loadImageElement(file: File): Promise<{
  source: CanvasImageSource
  width: number
  height: number
  cleanup: () => void
}> {
  if (typeof createImageBitmap === 'function') {
    return createImageBitmap(file)
      .then((bitmap) => ({
        source: bitmap as CanvasImageSource,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      }))
      .catch(() => loadViaHtmlImage(file))
  }

  return loadViaHtmlImage(file)
}

function loadViaHtmlImage(file: File): Promise<{
  source: CanvasImageSource
  width: number
  height: number
  cleanup: () => void
}> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()

    img.onload = () => {
      resolve({
        source: img,
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
        cleanup: () => URL.revokeObjectURL(objectUrl),
      })
    }

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('Kon de gekozen afbeelding niet uitlezen. Probeer een ander bestand (JPG, PNG of WebP).'))
    }

    img.src = objectUrl
  })
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: 'image/webp' | 'image/jpeg',
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Afbeelding comprimeren is mislukt.'))
          return
        }
        resolve(blob)
      },
      mimeType,
      quality
    )
  })
}

/**
 * Resizes an image client-side via HTML Canvas to max 1200px wide and compresses
 * it to WebP (or JPEG fallback) targeting ~150 KB before uploading to Supabase Storage.
 */
export async function compressDishImage(
  inputFile: File
): Promise<CompressedImageResult> {
  if (!inputFile.type.startsWith('image/')) {
    throw new Error('Kies een geldig afbeeldingsbestand (bijv. JPG, PNG of WebP).')
  }

  const { source, width: origWidth, height: origHeight, cleanup } =
    await loadImageElement(inputFile)

  try {
    const preferredMime: 'image/webp' | 'image/jpeg' = detectWebPSupport()
      ? 'image/webp'
      : 'image/jpeg'

    let scale = 1
    if (origWidth > MAX_WIDTH) {
      scale = Math.min(scale, MAX_WIDTH / origWidth)
    }
    if (origHeight * scale > MAX_HEIGHT) {
      scale = Math.min(scale, MAX_HEIGHT / origHeight)
    }

    let targetWidth = Math.max(1, Math.round(origWidth * scale))
    let targetHeight = Math.max(1, Math.round(origHeight * scale))

    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      throw new Error('Canvas-context is niet beschikbaar in deze browser.')
    }

    const drawToCanvas = (w: number, h: number) => {
      canvas.width = w
      canvas.height = h
      // Warm white fill prevents black background if PNG transparency converts to JPEG
      ctx.fillStyle = '#FAF9F5'
      ctx.fillRect(0, 0, w, h)
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(source, 0, 0, w, h)
    }

    drawToCanvas(targetWidth, targetHeight)

    const qualitySteps = [0.84, 0.76, 0.68, 0.6, 0.52, 0.45]
    let bestBlob = await canvasToBlob(canvas, preferredMime, qualitySteps[0])

    for (let i = 1; i < qualitySteps.length && bestBlob.size > TARGET_MAX_BYTES; i++) {
      bestBlob = await canvasToBlob(canvas, preferredMime, qualitySteps[i])
    }

    // If a high-detail photo is still significantly over ~180 KB, scale down slightly once more
    if (bestBlob.size > 185 * 1024 && targetWidth > 900) {
      targetWidth = Math.round(targetWidth * 0.8)
      targetHeight = Math.round(targetHeight * 0.8)
      drawToCanvas(targetWidth, targetHeight)
      bestBlob = await canvasToBlob(canvas, preferredMime, 0.68)
      if (bestBlob.size > TARGET_MAX_BYTES) {
        bestBlob = await canvasToBlob(canvas, preferredMime, 0.56)
      }
    }

    const extension = preferredMime === 'image/webp' ? 'webp' : 'jpg'
    const baseName = inputFile.name
      .replace(/\.[^.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .slice(0, 40) || 'gerecht'

    const compressedFile = new File([bestBlob], `${baseName}.${extension}`, {
      type: preferredMime,
      lastModified: Date.now(),
    })

    const previewUrl = URL.createObjectURL(compressedFile)

    return {
      file: compressedFile,
      previewUrl,
      width: targetWidth,
      height: targetHeight,
      originalSize: inputFile.size,
      compressedSize: compressedFile.size,
      mimeType: preferredMime,
    }
  } finally {
    cleanup()
  }
}
