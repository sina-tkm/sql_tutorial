'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { translate, type DictKey, type Locale } from '@/lib/i18n';

const STORAGE_KEY = 'sql-visualized:locale';

interface LocaleState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: DictKey, vars?: Record<string, string | number>) => string;
}

const LocaleContext = createContext<LocaleState>({
  locale: 'fa',
  setLocale: () => {},
  t: (key) => key,
});

/**
 * App locale (default: Persian, RTL). The saved preference is applied after
 * mount so the server-rendered HTML (Persian/RTL) stays hydration-stable.
 */
export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('fa');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'fa') setLocaleState(saved);
    } catch {
      /* private mode — locale just won't persist */
    }
  }, []);

  // Mirror the locale onto <html> for direction, lang and font selection.
  useEffect(() => {
    const el = document.documentElement;
    el.lang = locale;
    el.dir = locale === 'fa' ? 'rtl' : 'ltr';
  }, [locale]);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* private mode — locale just won't persist */
    }
  };

  return (
    <LocaleContext.Provider
      value={{ locale, setLocale, t: (key, vars) => translate(locale, key, vars) }}
    >
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale(): LocaleState {
  return useContext(LocaleContext);
}