import { useEffect, useState } from 'react';
import { resolveMediaUrl } from '@/shared/lib/media';

const processedSpriteCache = new Map<string, string>();

/**
 * Removes contiguous outer pitch-black (#000000) backdrop using a border BFS flood-fill
 * so dark interior clothing (leather jackets, coats, boots) remains 100% opaque while
 * producing a crisp transparent 2.5D character cutout.
 */
function stripBlackBackground(src: string): Promise<string> {
  const cached = processedSpriteCache.get(src);
  if (cached) return Promise.resolve(cached);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;

        // If the image already has transparent border pixels (e.g. PNG/WEBP cutout),
        // keep it untouched to preserve crisp edges and full opacity.
        let hasTransparentBorder = false;
        for (let x = 0; x < w; x += Math.max(1, Math.floor(w / 16))) {
          if (data[x * 4 + 3] < 250 || data[((h - 1) * w + x) * 4 + 3] < 250) {
            hasTransparentBorder = true;
            break;
          }
        }
        if (!hasTransparentBorder) {
          for (let y = 0; y < h; y += Math.max(1, Math.floor(h / 16))) {
            if (data[(y * w) * 4 + 3] < 250 || data[(y * w + (w - 1)) * 4 + 3] < 250) {
              hasTransparentBorder = true;
              break;
            }
          }
        }
        if (hasTransparentBorder) {
          processedSpriteCache.set(src, src);
          resolve(src);
          return;
        }

        const visited = new Uint8Array(w * h);
        const isBg = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        let head = 0;
        let tail = 0;

        const isNearBlack = (idx: number): boolean => {
          const p = idx * 4;
          const r = data[p];
          const g = data[p + 1];
          const b = data[p + 2];
          const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
          return maxC <= 38 && r + g + b <= 92;
        };

        const enqueueIfBlack = (x: number, y: number) => {
          const idx = y * w + x;
          if (visited[idx]) return;
          if (isNearBlack(idx)) {
            visited[idx] = 1;
            isBg[idx] = 1;
            queue[tail++] = idx;
          }
        };

        for (let x = 0; x < w; x++) {
          enqueueIfBlack(x, 0);
          enqueueIfBlack(x, h - 1);
        }
        for (let y = 0; y < h; y++) {
          enqueueIfBlack(0, y);
          enqueueIfBlack(w - 1, y);
        }

        while (head < tail) {
          const idx = queue[head++];
          const x = idx % w;
          const y = (idx - x) / w;

          if (x > 0) enqueueIfBlack(x - 1, y);
          if (x < w - 1) enqueueIfBlack(x + 1, y);
          if (y > 0) enqueueIfBlack(x, y - 1);
          if (y < h - 1) enqueueIfBlack(x, y + 1);
        }

        for (let idx = 0; idx < w * h; idx++) {
          if (isBg[idx]) {
            data[idx * 4 + 3] = 0;
          }
        }

        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const idx = y * w + x;
            if (isBg[idx]) continue;
            const touchesBg =
              isBg[idx - 1] || isBg[idx + 1] || isBg[idx - w] || isBg[idx + w];
            if (touchesBg) {
              const p = idx * 4;
              const lum = (data[p] + data[p + 1] + data[p + 2]) / 3;
              if (lum < 34) {
                data[p + 3] = Math.round((lum / 34) * 190);
              }
            }
          }
        }

        ctx.putImageData(imageData, 0, 0);
        const resultUrl = canvas.toDataURL('image/png');
        processedSpriteCache.set(src, resultUrl);
        resolve(resultUrl);
      } catch {
        resolve(src);
      }
    };
    img.onerror = () => reject(new Error('Failed to load sprite'));
    img.src = src;
  });
}

interface Sprite25DProps {
  src: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
}

export function Sprite25D({ src, fallbackSrc, alt, className = '' }: Sprite25DProps) {
  const resolvedSrc = resolveMediaUrl(src);
  const resolvedFallbackSrc = fallbackSrc ? resolveMediaUrl(fallbackSrc) : undefined;

  const [cutoutUrl, setCutoutUrl] = useState<string>(
    () => processedSpriteCache.get(resolvedSrc) ?? resolvedSrc,
  );
  const [isProcessed, setIsProcessed] = useState<boolean>(() =>
    processedSpriteCache.has(resolvedSrc),
  );
  const [failed, setFailed] = useState<boolean>(false);

  useEffect(() => {
    let mounted = true;
    setFailed(false);
    setCutoutUrl(processedSpriteCache.get(resolvedSrc) ?? resolvedSrc);
    setIsProcessed(processedSpriteCache.has(resolvedSrc));

    stripBlackBackground(resolvedSrc)
      .then((url) => {
        if (mounted) {
          setCutoutUrl(url);
          setIsProcessed(true);
        }
      })
      .catch(() => {
        if (mounted) {
          setCutoutUrl(resolvedSrc);
          setIsProcessed(true);
        }
      });
    return () => {
      mounted = false;
    };
  }, [resolvedSrc]);

  const activeSrc = failed && resolvedFallbackSrc ? resolvedFallbackSrc : cutoutUrl;
  const isNativeAlphaFormat = /\.(png|webp)(\?|$)/i.test(activeSrc);

  return (
    <img
      src={activeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      draggable={false}
      onError={() => {
        if (!failed && resolvedFallbackSrc && activeSrc !== resolvedFallbackSrc) {
          setFailed(true);
          setIsProcessed(true);
        }
      }}
      style={
        !isProcessed && !isNativeAlphaFormat
          ? {
              maskImage: 'radial-gradient(ellipse 46% 48% at 50% 48%, black 66%, transparent 100%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 46% 48% at 50% 48%, black 66%, transparent 100%)',
            }
          : undefined
      }
      className={`select-none pointer-events-none object-contain opacity-100 mix-blend-normal ${className}`}
    />
  );
}
