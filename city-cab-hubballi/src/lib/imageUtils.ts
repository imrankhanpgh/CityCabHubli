/**
 * Lightweight client-side image compression for local PC/laptop uploads.
 * Resizes images cleanly inside an offscreen canvas so uploaded photos stay
 * crisp, fast on slow mobile networks, and comfortably within Firestore limits.
 */

const MAX_DIMENSION = 1000;
const MAX_DATA_URL_LENGTH = 340000;

export interface CompressedImageResult {
  name: string;
  dataUrl: string;
  sizeKB: number;
}

export async function compressImageFile(
  file: File,
  maxWidth = MAX_DIMENSION,
  quality = 0.72,
): Promise<CompressedImageResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).');
  }

  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read the selected image.'));
      el.src = bitmapUrl;
    });

    const scale = Math.min(1, maxWidth / Math.max(img.width, img.height, 1));
    const targetW = Math.max(1, Math.round(img.width * scale));
    const targetH = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Image compression is not supported in this browser.');
    ctx.drawImage(img, 0, 0, targetW, targetH);

    // Try WebP first (best size/quality), fallback cleanly to JPEG
    const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
    let dataUrl = canvas.toDataURL('image/webp', quality);
    if (!dataUrl.startsWith('data:image/webp')) {
      dataUrl = canvas.toDataURL(mime, quality);
    }

    // If still larger than limit, compress harder as JPEG
    if (dataUrl.length > MAX_DATA_URL_LENGTH) {
      dataUrl = canvas.toDataURL('image/jpeg', 0.6);
    }
    if (dataUrl.length > MAX_DATA_URL_LENGTH) {
      const smallerCanvas = document.createElement('canvas');
      smallerCanvas.width = Math.max(1, Math.round(targetW * 0.7));
      smallerCanvas.height = Math.max(1, Math.round(targetH * 0.7));
      const sCtx = smallerCanvas.getContext('2d');
      if (sCtx) {
        sCtx.drawImage(canvas, 0, 0, smallerCanvas.width, smallerCanvas.height);
        dataUrl = smallerCanvas.toDataURL('image/jpeg', 0.55);
      }
    }

    if (dataUrl.length > MAX_DATA_URL_LENGTH) {
      throw new Error(
        'Image is still too large after compression. Please pick a smaller image.',
      );
    }

    const baseName = file.name.replace(/\.[^.]+$/, '').slice(0, 60) || 'Uploaded Image';
    const sizeKB = Math.max(1, Math.round((dataUrl.length * 3) / 4 / 1024));
    return {
      name: baseName,
      dataUrl,
      sizeKB,
    };
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}

/**
 * Resolve any image URL reference, substituting `media:<id>` from the loaded media map.
 */
export function resolveImageSrc(
  rawUrl: string | undefined,
  mediaMap: Record<string, string>,
  fallbackUrl: string,
): string {
  const val = (rawUrl || '').trim();
  if (!val) return fallbackUrl;
  if (val.startsWith('media:')) {
    const id = val.slice('media:'.length);
    return mediaMap[id] || fallbackUrl;
  }
  return val;
}
