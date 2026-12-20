'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Braces, Check, ChevronDown, Globe, Layers, Menu, Play, Search, X } from 'lucide-react';
import { CatalogIcon } from './CatalogIcon';
import { ThemeToggle } from './ThemeToggle';
import { Finder } from './Finder';
import { useLocale } from './LocaleContext';
import type { DictKey, Locale } from '@/lib/i18n';
import type { LucideIcon } from 'lucide-react';

interface NavItem {
  id: string;
  labelKey: DictKey;
  icon: LucideIcon | null;
  soon: boolean;
}

const NAV: NavItem[] = [
  { id: 'tutorials', labelKey: 'header.tutorials', icon: null, soon: false },
  // { id: 'playground', labelKey: 'header.playground', icon: Play, soon: true },
  // { id: 'exercises', labelKey: 'header.exercises', icon: Braces, soon: true },
  // { id: 'reference', labelKey: 'header.reference', icon: Layers, soon: true },
];


const LANGS: { id: Locale; code: string; native: string }[] = [
  { id: 'fa', code: 'FA', native: 'فارسی' },
  { id: 'en', code: 'EN', native: 'English' },
];

interface HeaderProps {
  onToggleSidebar?: () => void;
}

export function Header({ onToggleSidebar }: HeaderProps) {
  const { locale, setLocale, t } = useLocale();
  const [finderOpen, setFinderOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const langRef = useRef<HTMLDivElement>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const showToast = (msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  };

  // Global shortcuts: Ctrl/Cmd+K opens the finder, Escape closes overlays.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = !!target?.closest('input, textarea, select, [contenteditable="true"]');
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setFinderOpen((v) => !v);
        setLangOpen(false);
      } else if (e.key === 'Escape') {
        setFinderOpen(false);
        setLangOpen(false);
      } else if (!typing && e.key === '/') {
        e.preventDefault();
        setFinderOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Close the language menu on outside click.
  useEffect(() => {
    if (!langOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!langRef.current?.contains(e.target as Node)) setLangOpen(false);
    };
    window.addEventListener('mousedown', onDown);
    return () => window.removeEventListener('mousedown', onDown);
  }, [langOpen]);

  return (
    <>
      <header className="header">
        {onToggleSidebar && (
          <button
            type="button"
            className="tool-btn menu-btn"
            onClick={onToggleSidebar}
            aria-label={t('header.menuAria')}
          >
            <Menu size={18} aria-hidden />
          </button>
        )}

        <Link href="/" className="brand" aria-label="SQL Visualized — home">
          <span className="brand__logo" aria-hidden>
            <svg width="22" height="22" viewBox="0 0 64 64" fill="none">
              <path d="M16 22v20c0 4.4 7.2 8 16 8s16-3.6 16-8V22z" fill="currentColor" />
              <ellipse cx="32" cy="22" rx="16" ry="8" fill="currentColor" opacity="0.72" />
              <ellipse cx="32" cy="22" rx="9" ry="4.2" fill="var(--accent-wash)" />
            </svg>
          </span>
          <span className="brand__text">
            <strong>SQL Visualized</strong>
            <small>{t('header.brandTagline')}</small>
          </span>
        </Link>

        <nav className="topnav" aria-label={t('header.sectionsAria')}>
          {NAV.map((item) => {
            const IconCmp = item.icon;
            return (
              <Link
                key={item.id}
                href={item.id === 'tutorials' ? '/' : '#'}
                className={`topnav__item${item.id === 'tutorials' ? ' is-active' : ''}${item.soon ? ' is-soon' : ''}`}
                aria-label={t(item.labelKey)}
                aria-disabled={item.soon}
                onClick={(e) => {
                  if (item.soon) {
                    e.preventDefault();
                    showToast(t('header.comingSoon', { label: t(item.labelKey) }));
                  }
                }}
              >
                {item.id === 'tutorials' ? (
                  <CatalogIcon name="book-open" size={16} />
                ) : (
                  IconCmp && <IconCmp size={16} aria-hidden />
                )}
                <span>{t(item.labelKey)}</span>
                {item.soon && <span className="topnav__soon">soon</span>}
              </Link>
            );
          })}
        </nav>

        <div className="header__tools">
          <button
            type="button"
            className="search"
            onClick={() => setFinderOpen(true)}
            aria-label={t('header.searchAria')}
          >
            <Search size={15} aria-hidden />
            <span className="search__hint">{t('header.searchHint')}</span>
            <kbd>Ctrl K</kbd>
          </button>

          <div className="lang" ref={langRef}>
            <button
              type="button"
              className={`tool-btn lang__btn${langOpen ? ' is-open' : ''}`}
              onClick={() => setLangOpen((v) => !v)}
              aria-haspopup="menu"
              aria-expanded={langOpen}
              aria-label={t('header.languageAria')}
            >
              <Globe size={15} aria-hidden />
              <span>{locale.toUpperCase()}</span>
              <ChevronDown size={13} aria-hidden />
            </button>
            {langOpen && (
              <div className="lang__menu" role="menu">
                {LANGS.map((lang) => (
                  <button
                    key={lang.id}
                    type="button"
                    role="menuitem"
                    className={`lang__item${lang.id === locale ? ' is-on' : ''}`}
                    onClick={() => {
                      setLocale(lang.id);
                      setLangOpen(false);
                    }}
                  >
                    <span className="lang__code">{lang.code}</span>
                    <span className="lang__names">
                      <b>{lang.native}</b>
                    </span>
                    {lang.id === locale && <Check size={14} aria-hidden />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <ThemeToggle />

          <div className="credit">
            <Link href="/" className="credit__x" aria-label="SQL Visualized home">
              <X size={15} aria-hidden />
            </Link>
            <span className="credit__text">
              <small>{t('header.creditLead')}</small>
              <b>{t('header.creditBold')}</b>
            </span>
          </div>
        </div>
      </header>

      <Finder open={finderOpen} onClose={() => setFinderOpen(false)} />

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </>
  );
}