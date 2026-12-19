'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Braces, Check, ChevronDown, Globe, Layers, Menu, Play, Search, X } from 'lucide-react';
import { CatalogIcon } from './CatalogIcon';
import { ThemeToggle } from './ThemeToggle';
import { Finder } from './Finder';
import type { LucideIcon } from 'lucide-react';

interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon | null;
  soon: boolean;
}

const NAV: NavItem[] = [
  { id: 'tutorials', label: 'Tutorials', icon: null, soon: false },
  // { id: 'playground', label: 'Playground', icon: Play, soon: true },
  // { id: 'exercises', label: 'Exercises', icon: Braces, soon: true },
  // { id: 'reference', label: 'Reference', icon: Layers, soon: true },
];


const LANGS = [
  { id: 'en', code: 'EN', native: 'English', soon: false },
  { id: 'es', code: 'ES', native: 'Español', soon: true },
  { id: 'pt', code: 'PT', native: 'Português', soon: true },
  { id: 'fr', code: 'FR', native: 'Français', soon: true },
  { id: 'de', code: 'DE', native: 'Deutsch', soon: true },
];

interface HeaderProps {
  onToggleSidebar?: () => void;
}

export function Header({ onToggleSidebar }: HeaderProps) {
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
        <button
          type="button"
          className="tool-btn menu-btn"
          onClick={onToggleSidebar}
          aria-label="Open course menu"
        >
          <Menu size={18} aria-hidden />
        </button>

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
            <small>Animated SQL lessons</small>
          </span>
        </Link>

        <nav className="topnav" aria-label="Sections">
          {NAV.map((item) => {
            const IconCmp = item.icon;
            return (
              <Link
                key={item.id}
                href={item.id === 'tutorials' ? '/' : '#'}
                className={`topnav__item${item.id === 'tutorials' ? ' is-active' : ''}${item.soon ? ' is-soon' : ''}`}
                aria-disabled={item.soon}
                onClick={(e) => {
                  if (item.soon) {
                    e.preventDefault();
                    showToast(`${item.label} is coming soon.`);
                  }
                }}
              >
                {item.id === 'tutorials' ? (
                  <CatalogIcon name="book-open" size={16} />
                ) : (
                  IconCmp && <IconCmp size={16} aria-hidden />
                )}
                <span>{item.label}</span>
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
            aria-label="Search lessons and topics"
          >
            <Search size={15} aria-hidden />
            <span className="search__hint">Search topics…</span>
            <kbd>Ctrl K</kbd>
          </button>

          <div className="lang" ref={langRef}>
            <button
              type="button"
              className={`tool-btn lang__btn${langOpen ? ' is-open' : ''}`}
              onClick={() => setLangOpen((v) => !v)}
              aria-haspopup="menu"
              aria-expanded={langOpen}
              aria-label="Language"
            >
              <Globe size={15} aria-hidden />
              <span>EN</span>
              <ChevronDown size={13} aria-hidden />
            </button>
            {langOpen && (
              <div className="lang__menu" role="menu">
                {LANGS.map((lang) => (
                  <button
                    key={lang.id}
                    type="button"
                    role="menuitem"
                    className={`lang__item${lang.id === 'en' ? ' is-on' : ''}${lang.soon ? ' is-soon' : ''}`}
                    onClick={() => {
                      if (lang.soon) {
                        showToast(`${lang.native} is coming soon.`);
                      } else {
                        setLangOpen(false);
                      }
                    }}
                  >
                    <span className="lang__code">{lang.code}</span>
                    <span className="lang__names">
                      <b>{lang.native}</b>
                    </span>
                    {lang.id === 'en' ? (
                      <Check size={14} aria-hidden />
                    ) : (
                      <span className="lang__soon">soon</span>
                    )}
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
              <small>a visual course on</small>
              <b>SQL, step by step</b>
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