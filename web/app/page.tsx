'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Sparkles } from 'lucide-react';
import { Header } from '@/components/Header';
import { CatalogIcon } from '@/components/CatalogIcon';
import { useCatalog } from '@/components/CatalogContext';
import { getProgress, onProgressChange } from '@/lib/progress';

/**
 * Home: hero + lesson grid grouped by category, in the course's design
 * language. (The reference site opens straight into its lesson viewer; the
 * landing page follows the project brief and links into the same catalog.)
 */
export default function Home() {
  const { catalog, error } = useCatalog();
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
            {catalog ? `${catalog.lessonCount} animated lessons` : 'Animated SQL lessons'}
          </span>
          <h1>
            Learn SQL by <em>watching it happen</em>.
          </h1>
          <p>
            Every concept — from SELECT to window functions — animated step by step on real
            sample data. Watch rows filter, join, group and transform, then try the queries
            yourself in the live playground.
          </p>
          <div className="hero__cta">
            {firstLesson && (
              <Link href={`/lessons/${firstLesson.id}`} className="btn btn--primary">
                Start learning
                <ArrowRight size={15} aria-hidden />
              </Link>
            )}
            <a href="#categories" className="btn btn--ghost">
              Browse lessons
            </a>
          </div>
          <div className="hero__stats">
            <span>
              <b>{catalog?.lessonCount ?? '—'}</b> lessons
            </span>
            <span>
              <b>{catalog?.stepCount ?? '—'}</b> animated steps
            </span>
            <span>
              <b>5</b> sample tables
            </span>
            <span>
              <b>live</b> SQL playground
            </span>
          </div>
        </section>

        <section className="home-section" id="categories">
          <div className="home-section__head">
            <h2>Lessons by category</h2>
            <span>
              {error
                ? 'Could not load the catalog.'
                : catalog
                  ? `${catalog.lessonCount} lessons · ${catalog.stepCount} steps`
                  : 'Loading…'}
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
                    <span className="n">{cat.lessons.length} lessons</span>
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
                          <span className="steps">{l.steps} steps</span>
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