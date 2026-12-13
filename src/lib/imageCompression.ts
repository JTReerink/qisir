export interface CompressedImageResult {
  file: File
  previewUrl: string
  width: number
  height: number
  originalSize: number
  compressedSize: number
  mimeType: 'image/webp' | 'image/jpeg' | 'image/png' | 'image/svg+xml'
}

export interface CompressImageOptions {
  maxWidth: number
  maxHeight?: number
  targetMaxBytes: number
  defaultBaseName?: string
  preserveTransparency?: boolean
}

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
      reject(
        new Error(
          'Kon de gekozen afbeelding niet uitlezen. Probeer een ander bestand (JPG, PNG of WebP).'
        )
      )
    }

    img.src = objectUrl
  })
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: 'image/webp' | 'image/jpeg' | 'image/png',
  quality?: number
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
 * Resizes an image client-side via HTML Canvas and compresses it to WebP
 * (or PNG/JPEG fallback) targeting the configured max width and byte budget.
 */
export async function compressImage(
  inputFile: File,
  options: CompressImageOptions
): Promise<CompressedImageResult> {
  if (!inputFile.type.startsWith('image/')) {
    throw new Error(
      'Kies een geldig afbeeldingsbestand (bijv. JPG, PNG, WebP of SVG).'
    )
  }

  // Keep vector SVG logos crisp without rasterizing
  if (options.preserveTransparency && inputFile.type === 'image/svg+xml') {
    if (inputFile.size > 512 * 1024) {
      throw new Error('Dit SVG-bestand is groter dan 500 KB. Kies een kleiner logo-bestand.')
    }
    const previewUrl = URL.createObjectURL(inputFile)
    return {
      file: inputFile,
      previewUrl,
      width: options.maxWidth,
      height: options.maxWidth,
      originalSize: inputFile.size,
      compressedSize: inputFile.size,
      mimeType: 'image/svg+xml',
    }
  }

  const maxWidth = options.maxWidth
  const maxHeight = options.maxHeight ?? Math.round(options.maxWidth * 1.4)
  const targetMaxBytes = options.targetMaxBytes
  const preserveAlpha = Boolean(options.preserveTransparency)

  const {
    source,
    width: origWidth,
    height: origHeight,
    cleanup,
  } = await loadImageElement(inputFile)

  try {
    const supportsWebP = detectWebPSupport()
    const preferredMime: 'image/webp' | 'image/jpeg' | 'image/png' =
      preserveAlpha
        ? supportsWebP
          ? 'image/webp'
          : 'image/png'
        : supportsWebP
          ? 'image/webp'
          : 'image/jpeg'

    let scale = 1
    if (origWidth > maxWidth) {
      scale = Math.min(scale, maxWidth / origWidth)
    }
    if (origHeight * scale > maxHeight) {
      scale = Math.min(scale, maxHeight / origHeight)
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
      if (preserveAlpha) {
        ctx.clearRect(0, 0, w, h)
      } else {
        ctx.fillStyle = '#FAF9F5'
        ctx.fillRect(0, 0, w, h)
      }
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(source, 0, 0, w, h)
    }

    drawToCanvas(targetWidth, targetHeight)

    let bestBlob: Blob
    if (preferredMime === 'image/png') {
      bestBlob = await canvasToBlob(canvas, 'image/png')
    } else {
      const qualitySteps = preserveAlpha
        ? [0.92, 0.85, 0.78, 0.7]
        : [0.84, 0.76, 0.68, 0.6, 0.52, 0.45]

      bestBlob = await canvasToBlob(canvas, preferredMime, qualitySteps[0])
      for (
        let i = 1;
        i < qualitySteps.length && bestBlob.size > targetMaxBytes;
        i++
      ) {
        bestBlob = await canvasToBlob(canvas, preferredMime, qualitySteps[i])
      }

      if (
        !preserveAlpha &&
        bestBlob.size > targetMaxBytes * 1.2 &&
        targetWidth > 900
      ) {
        targetWidth = Math.round(targetWidth * 0.8)
        targetHeight = Math.round(targetHeight * 0.8)
        drawToCanvas(targetWidth, targetHeight)
        bestBlob = await canvasToBlob(canvas, preferredMime, 0.68)
        if (bestBlob.size > targetMaxBytes) {
          bestBlob = await canvasToBlob(canvas, preferredMime, 0.56)
        }
      }
    }

    const extension =
      preferredMime === 'image/webp'
        ? 'webp'
        : preferredMime === 'image/png'
          ? 'png'
          : 'jpg'

    const baseName =
      inputFile.name
        .replace(/\.[^.]+$/, '')
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, '-')
        .slice(0, 40) ||
      options.defaultBaseName ||
      'afbeelding'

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

/**
 * Compresses a dish photo to max 1200px wide, WebP/JPEG targeting ~150 KB.
 */
export function compressDishImage(
  inputFile: File
): Promise<CompressedImageResult> {
  return compressImage(inputFile, {
    maxWidth: 1200,
    maxHeight: 1600,
    targetMaxBytes: 155 * 1024,
    defaultBaseName: 'gerecht',
  })
}

/**
 * Compresses a homepage/site photo (hero or about) to max 1400px wide,
 * WebP/JPEG targeting ~200 KB.
 */
export function compressSiteImage(
  inputFile: File
): Promise<CompressedImageResult> {
  return compressImage(inputFile, {
    maxWidth: 1400,
    maxHeight: 1800,
    targetMaxBytes: 205 * 1024,
    defaultBaseName: 'qisir-foto',
  })
}

/**
 * Optimizes a brand logo while preserving alpha transparency (PNG/WebP/SVG),
 * max 600px wide targeting ~100 KB.
 */
export function compressLogoImage(
  inputFile: File
): Promise<CompressedImageResult> {
  return compressImage(inputFile, {
    maxWidth: 600,
    maxHeight: 600,
    targetMaxBytes: 105 * 1024,
    defaultBaseName: 'qisir-logo',
    preserveTransparency: true,
  })
}

/**
 * Optimizes a favicon while preserving transparency (max 128x128px).
 */
export function compressFaviconImage(
  inputFile: File
): Promise<CompressedImageResult> {
  return compressImage(inputFile, {
    maxWidth: 128,
    maxHeight: 128,
    targetMaxBytes: 40 * 1024,
    defaultBaseName: 'qisir-favicon',
    preserveTransparency: true,
  })
}
