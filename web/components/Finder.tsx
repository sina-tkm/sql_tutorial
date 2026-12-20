'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CornerDownLeft, Search } from 'lucide-react';
import { CatalogIcon } from './CatalogIcon';
import { useCatalog } from './CatalogContext';
import { useLocale } from './LocaleContext';
import { getProgress, onProgressChange, type ProgressState } from '@/lib/progress';

interface FinderProps {
  open: boolean;
  onClose: () => void;
}

interface Row {
  id: string;
  title: string;
  sub: string;
  steps: number;
  icon: string;
  categoryId: string;
}

/** Ctrl+K command palette: search every lesson, grouped by category. */
export function Finder({ open, onClose }: FinderProps) {
  const { catalog } = useCatalog();
  const { t } = useLocale();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const [progress, setProgress] = useState<ProgressState>({ done: [], last: null });
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    setProgress(getProgress());
    setQuery('');
    setSelected(0);
    // focus after the mount paint
    const t = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => onProgressChange(setProgress), []);

  const rows = useMemo<Row[]>(() => {
    if (!catalog) return [];
    return catalog.categories.flatMap((cat) =>
      cat.lessons.map((l) => ({
        id: l.id,
        title: l.title,
        sub: l.summary,
        steps: l.steps,
        icon: cat.icon,
        categoryId: cat.id,
      })),
    );
  }, [catalog]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) => r.title.toLowerCase().includes(q) || r.sub.toLowerCase().includes(q),
    );
  }, [rows, query]);

  // group filtered rows by category, preserving catalog order
  const groups = useMemo(() => {
    if (!catalog) return [];
    const byId = new Map(filtered.map((r) => [r.id, r]));
    return catalog.categories
      .map((cat) => ({
        cat,
        lessons: cat.lessons.filter((l) => byId.has(l.id)),
      }))
      .filter((g) => g.lessons.length > 0);
  }, [catalog, filtered]);

  const flat = useMemo(() => groups.flatMap((g) => g.lessons), [groups]);

  useEffect(() => {
    setSelected(0);
  }, [query]);

  // keep the selected row in view
  useEffect(() => {
    const el = listRef.current?.querySelector('.finder__row.is-selected');
    el?.scrollIntoView({ block: 'nearest' });
  }, [selected]);

  if (!open || !catalog) return null;

  const openRow = (id: string) => {
    onClose();
    router.push(`/lessons/${id}`);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelected((s) => Math.min(s + 1, flat.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelected((s) => Math.max(s - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const row = flat[selected];
      if (row) openRow(row.id);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  const last = progress.last;
  const lastRow = last ? rows.find((r) => r.id === last.id) : undefined;
  let flatIndex = -1;

  return (
    <div className="finder" onClick={onClose} role="dialog" aria-modal="true" aria-label={t('finder.searchAria')}>
      <div className="finder__panel" onClick={(e) => e.stopPropagation()}>
        <div className="finder__field">
          <Search size={17} aria-hidden />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={t('finder.placeholder')}
            aria-label={t('finder.inputAria')}
          />
          <kbd>esc</kbd>
        </div>

        <div className="finder__list" ref={listRef}>
          {!query && lastRow && (
            <>
              <div className="finder__section">{t('finder.recent')}</div>
              <button
                type="button"
                className={`finder__row${selected === -2 ? ' is-selected' : ''}`}
                onClick={() => openRow(lastRow.id)}
                onMouseEnter={() => setSelected(-2)}
              >
                <span className="finder__tile">
                  <CatalogIcon name={lastRow.icon} size={16} />
                </span>
                <span className="finder__row-text">
                  <b>{lastRow.title}</b>
                  <small>{t('finder.continueAt', { n: (last?.step ?? 0) + 1 })}</small>
                </span>
                <CornerDownLeft size={14} aria-hidden />
              </button>
            </>
          )}

          {groups.length === 0 && (
            <div className="finder__empty">{t('finder.noMatch', { q: query })}</div>
          )}

          {groups.map(({ cat, lessons }) => {
            const done = lessons.filter((l) => progress.done.includes(l.id)).length;
            return (
              <div key={cat.id}>
                <div className="finder__section">
                  {cat.title}
                  <span className="done">
                    {t('finder.done', { done, total: lessons.length })}
                  </span>
                </div>
                {lessons.map((l) => {
                  flatIndex += 1;
                  const idx = flatIndex;
                  return (
                    <button
                      key={l.id}
                      type="button"
                      className={`finder__row${selected === idx ? ' is-selected' : ''}`}
                      onClick={() => openRow(l.id)}
                      onMouseEnter={() => setSelected(idx)}
                    >
                      <span className="finder__tile">
                        <CatalogIcon name={cat.icon} size={16} />
                      </span>
                      <span className="finder__row-text">
                        <b>{l.title}</b>
                        <small>{l.summary}</small>
                      </span>
                      <span className="finder__steps">{t('finder.steps', { n: l.steps })}</span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>

        <div className="finder__foot">
          <span className="keys">
            <kbd>↑</kbd>
            <kbd>↓</kbd> {t('finder.move')}
          </span>
          <span className="keys">
            <kbd>⏎</kbd> {t('finder.open')}
          </span>
          <span className="keys">
            <kbd>esc</kbd> {t('finder.close')}
          </span>
          <span className="stats">
            {t('finder.stats', { lessons: catalog.lessonCount, steps: catalog.stepCount })}
          </span>
        </div>
      </div>
    </div>
  );
}