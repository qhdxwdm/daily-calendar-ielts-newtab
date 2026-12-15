import { WALLPAPERS_365 } from '../data/wallpapers';
import { WallpaperEntry } from '../types/calendar';
import { wrapContentDayIndex } from './dateEngine';

export const WALLPAPER_CACHE_NAME = 'wallpaper-cache-v1';

export interface LoadedWallpaperResult {
  src: string;
  isBlobUrl: boolean;
  source: 'cache' | 'network' | 'fallback';
  loadTimeMs: number;
  usedFallback: boolean;
}

const activeBlobUrls = new Set<string>();

export function revokeUnusedBlobUrl(url: string | null) {
  if (url && activeBlobUrls.has(url)) {
    URL.revokeObjectURL(url);
    activeBlobUrls.delete(url);
  }
}

function getAbsoluteUrl(relativeOrAbs: string): string {
  if (typeof window === 'undefined') return relativeOrAbs;
  return new URL(relativeOrAbs, window.location.origin).href;
}

/**
 * Cache-First wallpaper loader:
 * 1. Check Cache API ('wallpaper-cache-v1') -> convert to Blob URL for instant render.
 * 2. On miss, fetch CORS-enabled HD photo, store in Cache API, return Blob URL.
 * 3. On offline / CDN error / timeout, smoothly degrade to that day's local generated photograph.
 */
export async function loadWallpaperWithCache(
  entry: WallpaperEntry
): Promise<LoadedWallpaperResult> {
  const start = performance.now();
  const absUrl = getAbsoluteUrl(entry.url);

  if (typeof caches === 'undefined') {
    return {
      src: entry.url,
      isBlobUrl: false,
      source: 'network',
      loadTimeMs: Math.max(1, Math.round(performance.now() - start)),
      usedFallback: false,
    };
  }

  try {
    const cache = await caches.open(WALLPAPER_CACHE_NAME);
    const cachedResponse = await cache.match(absUrl);

    if (cachedResponse && cachedResponse.ok) {
      const blob = await cachedResponse.blob();
      const blobUrl = URL.createObjectURL(blob);
      activeBlobUrls.add(blobUrl);
      return {
        src: blobUrl,
        isBlobUrl: true,
        source: 'cache',
        loadTimeMs: Math.max(1, Math.round(performance.now() - start)),
        usedFallback: false,
      };
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);
    const networkResponse = await fetch(absUrl, {
      mode: 'cors',
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!networkResponse.ok) {
      throw new Error(`HTTP ${networkResponse.status}`);
    }

    await cache.put(absUrl, networkResponse.clone());
    const blob = await networkResponse.blob();
    const blobUrl = URL.createObjectURL(blob);
    activeBlobUrls.add(blobUrl);

    return {
      src: blobUrl,
      isBlobUrl: true,
      source: 'network',
      loadTimeMs: Math.max(1, Math.round(performance.now() - start)),
      usedFallback: false,
    };
  } catch {
    return {
      src: entry.fallbackUrl,
      isBlobUrl: false,
      source: 'fallback',
      loadTimeMs: Math.max(1, Math.round(performance.now() - start)),
      usedFallback: true,
    };
  }
}

/**
 * Schedules silent idle prefetch of tomorrow's wallpaper (wrapping 365 -> 1)
 * and prunes cached items outside the rolling 4-day window [day-2, day-1, day, day+1].
 */
export function scheduleTomorrowPrefetchAndPrune(contentDayIndex: number): () => void {
  const runTask = async () => {
    if (typeof caches === 'undefined') return;
    try {
      const cache = await caches.open(WALLPAPER_CACHE_NAME);
      const nextDay = wrapContentDayIndex(contentDayIndex + 1);
      const nextEntry = WALLPAPERS_365[nextDay - 1];

      if (nextEntry) {
        const nextUrl = getAbsoluteUrl(nextEntry.url);
        const existing = await cache.match(nextUrl);
        if (!existing) {
          const resp = await fetch(nextUrl, { mode: 'cors' });
          if (resp.ok) {
            await cache.put(nextUrl, resp);
          }
        }
      }

      const prev1 = wrapContentDayIndex(contentDayIndex - 1);
      const prev2 = wrapContentDayIndex(contentDayIndex - 2);
      const keepDays = new Set([prev2, prev1, contentDayIndex, nextDay]);
      const keepUrls = new Set(
        Array.from(keepDays).map((d) => getAbsoluteUrl(WALLPAPERS_365[d - 1].url))
      );

      const keys = await cache.keys();
      await Promise.all(
        keys
          .filter((req) => !keepUrls.has(req.url))
          .map((req) => cache.delete(req))
      );
    } catch {
      // Offline prefetch errors are safely ignored
    }
  };

  if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
    const id = window.requestIdleCallback(() => {
      void runTask();
    }, { timeout: 2500 });
    return () => window.cancelIdleCallback(id);
  }

  const timer = setTimeout(() => {
    void runTask();
  }, 600);
  return () => clearTimeout(timer);
}

export async function getWallpaperCacheCount(): Promise<number> {
  if (typeof caches === 'undefined') return 0;
  try {
    const cache = await caches.open(WALLPAPER_CACHE_NAME);
    const keys = await cache.keys();
    return keys.length;
  } catch {
    return 0;
  }
}

export async function clearWallpaperCache(): Promise<void> {
  if (typeof caches === 'undefined') return;
  try {
    await caches.delete(WALLPAPER_CACHE_NAME);
  } catch {
    // ignore
  }
}
