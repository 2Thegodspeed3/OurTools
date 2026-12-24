'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { AppSettings, Locale, ToastMessage } from '@/types/tool';
import {
  DEFAULT_SETTINGS,
  clearAllData,
  clearAllHistory,
  loadFavorites,
  loadProcessingHistory,
  loadRecent,
  loadSearchHistory,
  loadSettings,
  saveFavorites,
  saveProcessingHistory,
  saveRecent,
  saveSearchHistory,
  saveSettings,
  type ProcessingHistoryEntry,
  type RecentEntry,
} from '@/lib/storage';
import { getTranslations, type TranslationDict } from '@/lib/translations';

interface AppContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: TranslationDict;
  settings: AppSettings;
  updateSettings: (partial: Partial<AppSettings>) => void;
  favorites: string[];
  isFavorite: (id: string) => boolean;
  toggleFavorite: (id: string) => void;
  clearFavorites: () => void;
  recent: RecentEntry[];
  recordToolVisit: (id: string) => void;
  processingHistory: ProcessingHistoryEntry[];
  recordProcessing: (entry: Omit<ProcessingHistoryEntry, 'id' | 'timestamp'>) => void;
  clearProcessingHistoryOnly: () => void;
  searchHistory: string[];
  addSearchTerm: (term: string) => void;
  clearSearchHistoryOnly: () => void;
  clearHistory: () => void;
  resetAllData: () => void;
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
  toasts: ToastMessage[];
  toast: (message: string, variant?: ToastMessage['variant']) => void;
  dismissToast: (id: string) => void;
  hydrated: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recent, setRecent] = useState<RecentEntry[]>([]);
  const [processingHistory, setProcessingHistory] = useState<ProcessingHistoryEntry[]>([]);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [commandOpen, setCommandOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      const loadedSettings = loadSettings();
      setSettings(loadedSettings);
      setFavorites(loadFavorites());
      setRecent(loadRecent());
      setProcessingHistory(loadProcessingHistory());
      setSearchHistory(loadSearchHistory());
      document.documentElement.lang = loadedSettings.locale;
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.lang = settings.locale;
  }, [settings.locale, hydrated]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toast = useCallback((message: string, variant: ToastMessage['variant'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, variant }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      saveSettings(next);
      return next;
    });
  }, []);

  const setLocale = useCallback(
    (locale: Locale) => {
      updateSettings({ locale });
    },
    [updateSettings]
  );

  const isFavorite = useCallback((id: string) => favorites.includes(id), [favorites]);

  const toggleFavorite = useCallback(
    (id: string) => {
      const exists = favorites.includes(id);
      const next = exists ? favorites.filter((item) => item !== id) : [id, ...favorites];
      setFavorites(next);
      saveFavorites(next);
      toast(
        exists
          ? settings.locale === 'km'
            ? 'បានដកចេញពីឧបករណ៍ចូលចិត្ត'
            : 'Removed from favorites'
          : settings.locale === 'km'
            ? 'បានបន្ថែមទៅឧបករណ៍ចូលចិត្ត'
            : 'Added to favorites',
        'success'
      );
    },
    [favorites, settings.locale, toast]
  );

  const clearFavorites = useCallback(() => {
    setFavorites([]);
    saveFavorites([]);
  }, []);

  const recordToolVisit = useCallback((id: string) => {
    setRecent((prev) => {
      if (prev[0]?.id === id) return prev;
      const next = [{ id, timestamp: Date.now() }, ...prev.filter((item) => item.id !== id)].slice(0, 24);
      saveRecent(next);
      return next;
    });
  }, []);

  const recordProcessing = useCallback((entry: Omit<ProcessingHistoryEntry, 'id' | 'timestamp'>) => {
    const newEntry: ProcessingHistoryEntry = {
      ...entry,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
    };
    setProcessingHistory((prev) => {
      const next = [newEntry, ...prev].slice(0, 50);
      saveProcessingHistory(next);
      return next;
    });
  }, []);

  const clearProcessingHistoryOnly = useCallback(() => {
    setProcessingHistory([]);
    saveProcessingHistory([]);
  }, []);

  const addSearchTerm = useCallback((term: string) => {
    const cleaned = term.trim();
    if (cleaned.length < 2) return;
    setSearchHistory((prev) => {
      const next = [cleaned, ...prev.filter((t) => t.toLowerCase() !== cleaned.toLowerCase())].slice(0, 10);
      saveSearchHistory(next);
      return next;
    });
  }, []);

  const clearSearchHistoryOnly = useCallback(() => {
    setSearchHistory([]);
    saveSearchHistory([]);
  }, []);

  const clearHistory = useCallback(() => {
    clearAllHistory();
    setRecent([]);
    setProcessingHistory([]);
    setSearchHistory([]);
  }, []);

  const resetAllData = useCallback(() => {
    clearAllData();
    setSettings(DEFAULT_SETTINGS);
    setFavorites([]);
    setRecent([]);
    setProcessingHistory([]);
    setSearchHistory([]);
    document.documentElement.lang = DEFAULT_SETTINGS.locale;
  }, []);

  const t = useMemo(() => getTranslations(settings.locale), [settings.locale]);

  const value = useMemo<AppContextValue>(
    () => ({
      locale: settings.locale,
      setLocale,
      t,
      settings,
      updateSettings,
      favorites,
      isFavorite,
      toggleFavorite,
      clearFavorites,
      recent,
      recordToolVisit,
      processingHistory,
      recordProcessing,
      clearProcessingHistoryOnly,
      searchHistory,
      addSearchTerm,
      clearSearchHistoryOnly,
      clearHistory,
      resetAllData,
      commandOpen,
      setCommandOpen,
      toasts,
      toast,
      dismissToast,
      hydrated,
    }),
    [
      settings,
      setLocale,
      t,
      updateSettings,
      favorites,
      isFavorite,
      toggleFavorite,
      clearFavorites,
      recent,
      recordToolVisit,
      processingHistory,
      recordProcessing,
      clearProcessingHistoryOnly,
      searchHistory,
      addSearchTerm,
      clearSearchHistoryOnly,
      clearHistory,
      resetAllData,
      commandOpen,
      toasts,
      toast,
      dismissToast,
      hydrated,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
