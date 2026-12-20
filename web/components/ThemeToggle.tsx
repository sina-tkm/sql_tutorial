'use client';

import { Moon, Sun } from 'lucide-react';
import { useLocale } from './LocaleContext';

/**
 * Dark/light toggle. The current theme lives on <html data-theme> (set by the
 * inline head script); both icons are rendered and CSS picks the right one,
 * so there is no hydration mismatch.
 */
export function ThemeToggle() {
  const { t } = useLocale();
  const toggle = () => {
    const current =
      document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      window.localStorage.setItem('sql-visualized:theme', next);
    } catch {
      /* private mode — theme just won't persist */
    }
  };

  return (
    <button type="button" className="tool-btn theme-toggle" onClick={toggle} aria-label={t('header.themeAria')}>
      <Sun size={17} className="tt-sun" aria-hidden />
      <Moon size={17} className="tt-moon" aria-hidden />
    </button>
  );
}