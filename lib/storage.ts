import type { AppSettings, Locale } from '@/types/tool';

export const DEFAULT_SETTINGS: AppSettings = {
  locale: 'en',
  defaultUsdToKhr: 4100,
  reduceMotion: false,
  showKhmerSubtitles: false,
};

const KEYS = {
  favorites: 'ourtools_favorites_v1',
  recent: 'ourtools_recent_v1',
  processingHistory: 'ourtools_processing_history_v1',
  searchHistory: 'ourtools_search_history_v1',
  settings: 'ourtools_settings_v1',
} as const;

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export function loadFavorites(): string[] {
  const data = safeRead<unknown>(KEYS.favorites, []);
  return Array.isArray(data) ? data.filter((v): v is string => typeof v === 'string') : [];
}

export function saveFavorites(ids: string[]): void {
  safeWrite(KEYS.favorites, Array.from(new Set(ids)));
}

export interface RecentEntry {
  id: string;
  timestamp: number;
}

export interface ProcessingHistoryEntry {
  id: string;
  toolId: string;
  fileName: string;
  inputSize?: number;
  outputSize?: number;
  durationMs?: number;
  status: 'success' | 'error';
  timestamp: number;
}

export function loadRecent(): RecentEntry[] {
  const data = safeRead<unknown>(KEYS.recent, []);
  if (!Array.isArray(data)) return [];
  return data
    .filter(
      (item): item is RecentEntry =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as RecentEntry).id === 'string' &&
        typeof (item as RecentEntry).timestamp === 'number'
    )
    .slice(0, 24);
}

export function saveRecent(entries: RecentEntry[]): void {
  safeWrite(KEYS.recent, entries.slice(0, 24));
}

export function loadProcessingHistory(): ProcessingHistoryEntry[] {
  const data = safeRead<unknown>(KEYS.processingHistory, []);
  if (!Array.isArray(data)) return [];
  return data
    .filter(
      (item): item is ProcessingHistoryEntry =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as ProcessingHistoryEntry).id === 'string' &&
        typeof (item as ProcessingHistoryEntry).toolId === 'string' &&
        typeof (item as ProcessingHistoryEntry).fileName === 'string' &&
        typeof (item as ProcessingHistoryEntry).timestamp === 'number'
    )
    .slice(0, 50);
}

export function saveProcessingHistory(entries: ProcessingHistoryEntry[]): void {
  safeWrite(KEYS.processingHistory, entries.slice(0, 50));
}

export function loadSearchHistory(): string[] {
  const data = safeRead<unknown>(KEYS.searchHistory, []);
  return Array.isArray(data)
    ? data.filter((v): v is string => typeof v === 'string').slice(0, 12)
    : [];
}

export function saveSearchHistory(terms: string[]): void {
  safeWrite(KEYS.searchHistory, terms.slice(0, 12));
}

export function loadSettings(): AppSettings {
  const raw = safeRead<Partial<AppSettings>>(KEYS.settings, {});
  const locale: Locale = raw.locale === 'km' ? 'km' : 'en';
  const defaultUsdToKhr =
    typeof raw.defaultUsdToKhr === 'number' && Number.isFinite(raw.defaultUsdToKhr) && raw.defaultUsdToKhr > 0
      ? raw.defaultUsdToKhr
      : DEFAULT_SETTINGS.defaultUsdToKhr;
  return {
    locale,
    defaultUsdToKhr,
    reduceMotion: Boolean(raw.reduceMotion),
    showKhmerSubtitles: Boolean(raw.showKhmerSubtitles),
  };
}

export function saveSettings(settings: AppSettings): void {
  safeWrite(KEYS.settings, settings);
}

export function clearAllHistory(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(KEYS.recent);
    window.localStorage.removeItem(KEYS.processingHistory);
    window.localStorage.removeItem(KEYS.searchHistory);
  } catch {
    // Ignore errors
  }
}

export function clearAllData(): void {
  if (typeof window === 'undefined') return;
  try {
    Object.values(KEYS).forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // Ignore errors
  }
}
