'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, ChevronRight } from 'lucide-react';
import { CatalogIcon } from './CatalogIcon';
import { useCatalog } from './CatalogContext';
import { useLocale } from './LocaleContext';
import { getProgress, onProgressChange, type ProgressState } from '@/lib/progress';

interface SidebarProps {
  /** currently open lesson (highlighted in the TOC) */
  currentSlug?: string;
  /** mobile drawer state */
  open: boolean;
  onClose: () => void;
}

/** Course outline: chapters → lessons, completion marks, progress meter. */
export function Sidebar({ currentSlug, open, onClose }: SidebarProps) {
  const { catalog } = useCatalog();
  const { t } = useLocale();
  const [progress, setProgress] = useState<ProgressState>({ done: [], last: null });
  // Expand the current lesson's chapter synchronously (lazy initializer) so the
  // lesson links are present in server-rendered HTML for crawlers / no-JS.
  const [openChapters, setOpenChapters] = useState<Set<string>>(() => {
    const current = catalog?.categories.find((c) => c.lessons.some((l) => l.id === currentSlug));
    return new Set([current?.id ?? catalog?.categories[0]?.id ?? '']);
  });
  const [initialized, setInitialized] = useState(false);

  useEffect(() => onProgressChange(setProgress), []);

  // expand the chapter of the current lesson (first run only)
  useEffect(() => {
    if (!catalog || initialized) return;
    const current = catalog.categories.find((c) => c.lessons.some((l) => l.id === currentSlug));
    setOpenChapters(new Set([current?.id ?? catalog.categories[0]?.id ?? '']));
    setInitialized(true);
  }, [catalog, currentSlug, initialized]);

  if (!catalog) {
    return (
      <aside className="sidebar" aria-label={t('sidebar.contentsAria')}>
        <div className="sidebar__head">
          <h2>{t('sidebar.course')}</h2>
        </div>
      </aside>
    );
  }

  const doneCount = catalog.categories
    .flatMap((c) => c.lessons)
    .filter((l) => progress.done.includes(l.id)).length;

  const toggleChapter = (id: string) => {
    setOpenChapters((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <>
      {open && <div className="sidebar-scrim" onClick={onClose} aria-hidden />}
      <aside className={`sidebar${open ? ' is-open' : ''}`} aria-label={t('sidebar.contentsAria')}>
        <div className="sidebar__head">
          <h2>
            <CatalogIcon name="book-open" size={16} />
            {t('sidebar.course')}
          </h2>
          <span>{t('sidebar.lessons', { n: catalog.lessonCount })}</span>
        </div>

        <nav className="toc">
          {catalog.categories.map((cat) => {
            const isOpen = openChapters.has(cat.id);
            const catDone = cat.lessons.filter((l) => progress.done.includes(l.id)).length;
            const hasCurrent = cat.lessons.some((l) => l.id === currentSlug);
            return (
              <div key={cat.id} className={`toc-chapter${isOpen ? ' is-open' : ''}${hasCurrent ? ' is-active' : ''}`}>
                <button
                  type="button"
                  className="toc-chapter__head"
                  onClick={() => toggleChapter(cat.id)}
                  aria-expanded={isOpen}
                >
                  <ChevronRight size={14} className="toc-chapter__chev" aria-hidden />
                  <CatalogIcon name={cat.icon} size={15} />
                  <span className="toc-chapter__title">{cat.title}</span>
                  <span className="toc-chapter__count">
                    {catDone}/{cat.lessons.length}
                  </span>
                </button>
                {isOpen && (
                  <div className="toc-chapter__lessons">
                    {cat.lessons.map((l) => {
                      const isDone = progress.done.includes(l.id);
                      const isCurrent = l.id === currentSlug;
                      return (
                        <div
                          key={l.id}
                          className={`toc-lesson${isDone ? ' is-done' : ''}${isCurrent ? ' is-current' : ''}`}
                        >
                          <Link href={`/lessons/${l.id}`} onClick={onClose}>
                            <span className="toc-mark" aria-hidden>
                              {isDone && <Check size={10} strokeWidth={3.5} />}
                            </span>
                            <span className="toc-lesson__title">{l.title}</span>
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="course-progress">
          <strong>{t('sidebar.progress')}</strong>
          <span className="meter" role="progressbar" aria-valuenow={doneCount} aria-valuemin={0} aria-valuemax={catalog.lessonCount}>
            <span style={{ width: `${(doneCount / catalog.lessonCount) * 100}%` }} />
          </span>
          <span>
            {doneCount} / {catalog.lessonCount}
          </span>
        </div>
      </aside>
    </>
  );
}