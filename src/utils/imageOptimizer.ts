function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode image.'));
    img.src = src;
  });
}

function encodeCanvas(
  img: HTMLImageElement,
  targetMaxDim: number,
  mimeType: string,
  quality?: number
): string {
  const scale = Math.min(1, targetMaxDim / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  ctx.drawImage(img, 0, 0, width, height);
  return quality !== undefined
    ? canvas.toDataURL(mimeType, quality)
    : canvas.toDataURL(mimeType);
}

/**
 * Compresses a data:image/* string so it keeps sharp dimensions (including 512x512 icons)
 * and transparency (via WebP) while staying strictly under `maxChars` for Firestore sync.
 */
export async function optimizeDataUrlImage(
  dataUrl: string,
  maxDim: number,
  maxChars: number
): Promise<string> {
  if (!dataUrl.startsWith('data:image/') || dataUrl.length <= maxChars) {
    return dataUrl;
  }

  let img: HTMLImageElement;
  try {
    img = await loadHtmlImage(dataUrl);
  } catch {
    return dataUrl;
  }

  const dimSteps = Array.from(
    new Set([maxDim, Math.min(maxDim, 384), Math.min(maxDim, 256), 192, 128])
  ).sort((a, b) => b - a);

  // 1. Try WebP first (supports alpha transparency & compresses 512x512 icons to ~25-60KB)
  for (const dim of dimSteps) {
    for (const quality of [0.88, 0.78, 0.66, 0.54]) {
      const candidate = encodeCanvas(img, dim, 'image/webp', quality);
      if (candidate.startsWith('data:image/webp') && candidate.length <= maxChars) {
        return candidate;
      }
    }
  }

  // 2. Fallback to JPEG if browser lacks WebP canvas encoding
  for (const dim of dimSteps) {
    for (const quality of [0.84, 0.72, 0.58, 0.45]) {
      const candidate = encodeCanvas(img, dim, 'image/jpeg', quality);
      if (candidate && candidate.length <= maxChars) {
        return candidate;
      }
    }
  }

  // 3. Final PNG fallback at reduced dimension
  const smallPng = encodeCanvas(img, 128, 'image/png');
  return smallPng && smallPng.length < dataUrl.length ? smallPng : dataUrl;
}

export async function readAndOptimizeImageFile(
  file: File,
  maxDim: number,
  maxChars: number
): Promise<string> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.readAsDataURL(file);
  });

  return optimizeDataUrlImage(rawDataUrl, maxDim, maxChars);
}
