const STORAGE_KEY = 'cd_translation_cache_v1';
const MAX_CACHED_ENTRIES = 150;

let memoryCache: Record<string, string> | null = null;

function loadCache(): Record<string, string> {
  if (memoryCache) return memoryCache;
  if (typeof window === 'undefined') {
    memoryCache = {};
    return memoryCache;
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        memoryCache = parsed;
        return memoryCache;
      }
    }
  } catch {
    // Ignore storage parse failure
  }
  memoryCache = {};
  return memoryCache;
}

export function buildTranslationCacheKey(targetLang: string, text: string): string {
  const normalized = text.trim().replace(/\s+/g, ' ');
  return `${targetLang}::${normalized.length}::${normalized.slice(0, 80)}::${normalized.slice(-24)}`;
}

export function getCachedTranslation(targetLang: string, text: string): string | null {
  const key = buildTranslationCacheKey(targetLang, text);
  const store = loadCache();
  return store[key] || null;
}

export function setCachedTranslation(targetLang: string, text: string, translatedText: string): void {
  if (!translatedText) return;
  const key = buildTranslationCacheKey(targetLang, text);
  const store = loadCache();
  store[key] = translatedText;

  const keys = Object.keys(store);
  if (keys.length > MAX_CACHED_ENTRIES) {
    const excess = keys.length - MAX_CACHED_ENTRIES;
    for (let i = 0; i < excess; i++) {
      delete store[keys[i]];
    }
  }

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore quota exceeded
    }
  }
}
