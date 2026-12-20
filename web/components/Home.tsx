'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Sparkles } from 'lucide-react';
import { Header } from '@/components/Header';
import { CatalogIcon } from '@/components/CatalogIcon';
import { useCatalog } from '@/components/CatalogContext';
import { useLocale } from '@/components/LocaleContext';
import { getProgress, onProgressChange } from '@/lib/progress';

/**
 * Home: hero + lesson grid grouped by category, in the course's design
 * language. (The reference site opens straight into its lesson viewer; the
 * landing page follows the project brief and links into the same catalog.)
 */
export function Home() {
  const { catalog, error } = useCatalog();
  const { t } = useLocale();
  const [done, setDone] = useState<string[]>([]);

  useEffect(() => {
    setDone(getProgress().done);
    return onProgressChange((s) => setDone(s.done));
  }, []);

  const firstLesson = catalog?.categories[0]?.lessons[0];

  return (
    <>
      <Header />
      <main className="home">
        <section className="hero">
          <div className="hero__grid" aria-hidden />
          <span className="hero__badge">
            <Sparkles size={13} aria-hidden />
            {catalog ? t('home.badge', { n: catalog.lessonCount }) : t('home.badgeFallback')}
          </span>
          <h1>
            {t('home.titleA')}
            <em>{t('home.titleEm')}</em>
            {t('home.titleB')}
          </h1>
          <p>{t('home.subtitle')}</p>
          <div className="hero__cta">
            {firstLesson && (
              <Link href={`/lessons/${firstLesson.id}`} className="btn btn--primary">
                {t('home.start')}
                <ArrowRight size={15} aria-hidden />
              </Link>
            )}
            <a href="#categories" className="btn btn--ghost">
              {t('home.browse')}
            </a>
          </div>
          <div className="hero__stats">
            <span>
              <b>{catalog?.lessonCount ?? '—'}</b> {t('home.statLessons')}
            </span>
            <span>
              <b>{catalog?.stepCount ?? '—'}</b> {t('home.statSteps')}
            </span>
            <span>
              <b>5</b> {t('home.statTables')}
            </span>
            <span>
              <b>{t('home.statLive')}</b> {t('home.statPlayground')}
            </span>
          </div>
        </section>

        <section className="home-section" id="categories">
          <div className="home-section__head">
            <h2>{t('home.categories')}</h2>
            <span>
              {error
                ? t('home.catalogError')
                : catalog
                  ? t('home.catalogCount', { lessons: catalog.lessonCount, steps: catalog.stepCount })
                  : t('home.loading')}
            </span>
          </div>

          {!catalog && !error && (
            <div className="cat-grid">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="cat-card" aria-hidden>
                  <div className="skeleton-line" style={{ width: 140, height: 20 }} />
                  <div className="skeleton-line" style={{ width: '100%', height: 14, marginTop: 14 }} />
                  <div className="skeleton-line" style={{ width: '80%', height: 14, marginTop: 8 }} />
                  <div className="skeleton-line" style={{ width: '100%', height: 120, marginTop: 16, borderRadius: 10 }} />
                </div>
              ))}
            </div>
          )}

          {catalog && (
            <div className="cat-grid">
              {catalog.categories.map((cat) => (
                <div className="cat-card" key={cat.id} id={cat.id}>
                  <div className="cat-card__head">
                    <span className="cat-card__icon">
                      <CatalogIcon name={cat.icon} size={18} />
                    </span>
                    <h3>{cat.title}</h3>
                    <span className="n">{t('home.lessons', { n: cat.lessons.length })}</span>
                  </div>
                  <p className="cat-card__blurb">{cat.blurb}</p>
                  <div className="cat-card__lessons">
                    {cat.lessons.map((l) => {
                      const isDone = done.includes(l.id);
                      return (
                        <Link key={l.id} href={`/lessons/${l.id}`} className={isDone ? 'is-done' : undefined}>
                          <span className="mark" aria-hidden>
                            {isDone && <Check size={10} strokeWidth={3.5} />}
                          </span>
                          <span className="ttl">{l.title}</span>
                          <span className="steps">{t('home.steps', { n: l.steps })}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}