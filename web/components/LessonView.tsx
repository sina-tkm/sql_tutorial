'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { Stage } from './Stage';
import { StepCard } from './StepCard';
import { GoalsCard } from './GoalsCard';
import { SqlEditor } from './SqlEditor';
import { SqlCode } from './SqlCode';
import { CatalogIcon } from './CatalogIcon';
import { useCatalog } from './CatalogContext';
import { useLocale } from './LocaleContext';
import { fetchLesson } from '@/lib/api';
import {
  getProgress,
  markLessonDone,
  notifyProgressChange,
  setLast,
  unmarkLessonDone,
} from '@/lib/progress';
import type { Lesson } from '@/lib/types';

const SPEEDS = [0.5, 1, 1.5, 2];
const BASE_INTERVAL_MS = 3400;

/**
 * The lesson player: fetches the lesson, owns step state + playback,
 * and renders the full course shell (header, sidebar, stage, step card,
 * stepper bar, try-it editor).
 */
export function LessonView({ slug, initialLesson }: { slug: string; initialLesson?: Lesson }) {
  const { catalog } = useCatalog();
  const { locale, t } = useLocale();
  const router = useRouter();

  const [lesson, setLesson] = useState<Lesson | null>(initialLesson ?? null);
  const [error, setError] = useState<string | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(1);
  const [replayNonce, setReplayNonce] = useState(0);
  const [visited, setVisited] = useState<Set<number>>(() => new Set([0]));
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [done, setDone] = useState(false);
  const initialized = useRef(false);

  // ---- fetch the lesson -------------------------------------------------
  useEffect(() => {
    // The server-rendered lesson is the default locale (fa); fetch otherwise.
    if (initialLesson && locale === 'fa') {
      initialized.current = false;
      setLesson(initialLesson);
      return;
    }
    let alive = true;
    initialized.current = false;
    setLesson(null);
    setError(null);
    fetchLesson(slug, locale)
      .then((l) => alive && setLesson(l))
      .catch((err: unknown) => alive && setError(err instanceof Error ? err.message : String(err)));
    return () => {
      alive = false;
    };
  }, [slug, initialLesson, locale]);

  useEffect(() => {
    setDone(getProgress().done.includes(slug));
  }, [slug]);

  // ---- initial step: ?step= wins, otherwise resume last position --------
  useEffect(() => {
    if (!lesson || initialized.current) return;
    // Read ?step= from the URL on mount only (not useSearchParams, which
    // forces a client-side bailout and leaves crawlers with a skeleton).
    const param = Number(
      new URLSearchParams(window.location.search).get('step') ?? '',
    );
    const last = getProgress().last;
    let initial = 0;
    if (Number.isInteger(param) && param >= 1 && param <= lesson.steps.length) {
      initial = param - 1;
    } else if (last?.id === slug) {
      initial = Math.min(Math.max(last.step, 0), lesson.steps.length - 1);
    }
    setStepIndex(initial);
    setVisited(new Set([initial]));
    initialized.current = true;
  }, [lesson, slug]);

  // ---- step navigation ---------------------------------------------------
  const gotoStep = useCallback(
    (i: number) => {
      if (!lesson) return;
      const clamped = Math.max(0, Math.min(i, lesson.steps.length - 1));
      setStepIndex(clamped);
      setVisited((v) => new Set(v).add(clamped));
      setLast(slug, clamped);
      router.replace(`/lessons/${slug}?step=${clamped + 1}`, { scroll: false });
    },
    [lesson, slug, router],
  );

  // ---- autoplay ----------------------------------------------------------
  useEffect(() => {
    if (!playing || !lesson) return;
    if (stepIndex >= lesson.steps.length - 1) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => gotoStep(stepIndex + 1), BASE_INTERVAL_MS / SPEEDS[speedIdx]);
    return () => window.clearTimeout(t);
  }, [playing, stepIndex, lesson, speedIdx, gotoStep]);

  // ---- keyboard: ←/→ steps (wrap), Space play/pause, R replay -----------
  useEffect(() => {
    if (!lesson) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        gotoStep((stepIndex + 1) % lesson.steps.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        gotoStep((stepIndex - 1 + lesson.steps.length) % lesson.steps.length);
      } else if (e.key === ' ') {
        e.preventDefault();
        setPlaying((p) => !p);
      } else if (e.key === 'r' || e.key === 'R') {
        setReplayNonce((n) => n + 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lesson, stepIndex, gotoStep]);

  // ---- document title ----------------------------------------------------
  useEffect(() => {
    if (!lesson) return;
    document.title = `${lesson.title} — SQL Visualized`;
    return () => {
      document.title = '🗄️ SQL Visualized — Learn SQL with Animated Lessons';
    };
  }, [lesson]);

  // ---- completion ----------------------------------------------------------
  const toggleDone = () => {
    if (done) {
      unmarkLessonDone(slug);
      setDone(false);
    } else {
      markLessonDone(slug);
      setDone(true);
    }
    notifyProgressChange();
  };

  // ---- lesson ordering (prev / next) ---------------------------------------
  const flatLessons = useMemo(
    () => catalog?.categories.flatMap((c) => c.lessons.map((l) => ({ ...l, categoryId: c.id }))) ?? [],
    [catalog],
  );
  const lessonIdx = flatLessons.findIndex((l) => l.id === slug);
  const prevLesson = lessonIdx > 0 ? flatLessons[lessonIdx - 1] : null;
  const nextLesson = lessonIdx >= 0 && lessonIdx < flatLessons.length - 1 ? flatLessons[lessonIdx + 1] : null;
  const category = catalog?.categories.find((c) => c.id === lesson?.categoryId);
  const relatedLessons =
    category?.lessons.filter((l) => l.id !== slug) ?? [];

  // ---- render ---------------------------------------------------------------
  const shell = (content: React.ReactNode) => (
    <>
      <Header onToggleSidebar={() => setSidebarOpen((v) => !v)} />
      <div className={`shell${sidebarOpen ? ' sidebar-open' : ''}`}>{content}</div>
    </>
  );

  if (error) {
    return shell(
      <div className="workspace" style={{ gridTemplateAreas: '"main" "main"', gridTemplateColumns: 'minmax(0,1fr)' }}>
        <main className="main" style={{ padding: 40 }}>
          <div className="card" style={{ padding: 28, maxWidth: 480 }}>
            <h1 style={{ margin: '0 0 8px', fontSize: 20 }}>{t('lesson.notFound')}</h1>
            <p style={{ margin: '0 0 16px', color: 'var(--ink-muted)', fontSize: 14 }}>{error}</p>
            <Link href="/" className="btn btn--primary">
              {t('lesson.backToLessons')}
            </Link>
          </div>
        </main>
      </div>,
    );
  }

  if (!lesson) {
    return shell(
      <div className="workspace" style={{ gridTemplateAreas: '"main" "main"', gridTemplateColumns: 'minmax(0,1fr)' }}>
        <main className="main" style={{ padding: 40 }} aria-busy="true">
          <div className="skeleton-line" style={{ width: 260, height: 30 }} />
          <div className="skeleton-line" style={{ width: '60%', height: 16, marginTop: 14 }} />
          <div className="skeleton-line" style={{ width: '100%', height: 260, marginTop: 24, borderRadius: 16 }} />
        </main>
      </div>,
    );
  }

  const step = lesson.steps[stepIndex];

  return shell(
    <div className="workspace">
      <Sidebar currentSlug={slug} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="main">
        <div className="crumbs">
          <Link href="/" className="crumbs__chip">
            <CatalogIcon name="book-open" size={13} />
            {t('lesson.tutorials')}
          </Link>
          <span className="crumbs__sep" aria-hidden>
            —
          </span>
          <Link href={`/#${lesson.categoryId}`} className="crumbs__chip is-current">
            {category && <CatalogIcon name={category.icon} size={13} />}
            {category?.title ?? lesson.categoryId}
          </Link>
        </div>

        <h1 className="lesson__title">{lesson.title}</h1>
        <p className="lesson__summary">{lesson.summary}</p>

        {step.query && (
          <div key={`q-${stepIndex}`} className="step-fade stage-query">
            <SqlCode code={step.query} />
          </div>
        )}

        {step.stage && <Stage stage={step.stage} replayNonce={replayNonce} />}

        <SqlEditor initialQuery={lesson.query} tables={lesson.tables} />

        {relatedLessons.length > 0 && (
          <section aria-labelledby="related-lessons-heading">
            <h2 id="related-lessons-heading">{t('lesson.related')}</h2>
            <ul>
              {relatedLessons.map((related) => (
                <li key={related.id}>
                  <Link href={`/lessons/${related.id}`}>{related.title}</Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>

      <aside className="rail">
        <div key={`sc-${stepIndex}`} className="step-fade">
          <StepCard lesson={lesson} step={step} stepIndex={stepIndex} isDone={done} onToggleDone={toggleDone} />
        </div>
        <GoalsCard goals={lesson.goals} currentStep={stepIndex} />
        <nav className="lesson-nav" aria-label={t('lesson.navAria')}>
          {prevLesson ? (
            <Link href={`/lessons/${prevLesson.id}`} className="btn btn--ghost lesson-nav__btn" title={prevLesson.title}>
              <ChevronLeft size={14} aria-hidden />
              <span>{t('lesson.previousLesson')}</span>
            </Link>
          ) : (
            <span />
          )}
          {nextLesson ? (
            <Link
              href={`/lessons/${nextLesson.id}`}
              className="btn btn--ghost lesson-nav__btn lesson-nav__btn--next"
              title={nextLesson.title}
            >
              <span>{t('lesson.nextLesson')}</span>
              <ChevronRight size={14} aria-hidden />
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </aside>

      <div className="lessonbar">
        <div className="lessonbar__meta">
          <span className="lessonbar__icon">
            <BookOpen size={17} aria-hidden />
          </span>
          <span className="lessonbar__text">
            <small>
              {t('lesson.position', { a: lessonIdx + 1, b: flatLessons.length })}
              <span className="lessonbar__time">
                <Clock size={11} aria-hidden /> {t('lesson.minutes', { n: lesson.minutes })}
              </span>
            </small>
            <strong>{lesson.title}</strong>
          </span>
        </div>

        <div className="playback" role="group" aria-label={t('lesson.playbackAria')}>
          <button
            type="button"
            className={`tool-btn${playing ? ' is-on' : ''}`}
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? t('lesson.pauseAria') : t('lesson.playAria')}
            title={playing ? t('lesson.pauseTitle') : t('lesson.playTitle')}
          >
            {playing ? <Pause size={15} aria-hidden /> : <Play size={15} aria-hidden />}
          </button>
          <button
            type="button"
            className="tool-btn"
            onClick={() => setReplayNonce((n) => n + 1)}
            aria-label={t('lesson.replayAria')}
            title={t('lesson.replayTitle')}
          >
            <RotateCcw size={14} aria-hidden />
          </button>
          <button
            type="button"
            className="speed-btn"
            onClick={() => setSpeedIdx((s) => (s + 1) % SPEEDS.length)}
            aria-label={t('lesson.speedAria', { x: SPEEDS[speedIdx] })}
            title={t('lesson.speedTitle')}
          >
            {SPEEDS[speedIdx]}×
          </button>
        </div>

        <div className="stepper" role="group" aria-label={t('lesson.stepsAria')}>
          {lesson.steps.map((s, i) => (
            <button
              key={i}
              type="button"
              className={`stepper__step${i === stepIndex ? ' is-current' : visited.has(i) ? ' is-done' : ''}`}
              onClick={() => gotoStep(i)}
              aria-current={i === stepIndex ? 'step' : undefined}
              aria-label={t('lesson.stepAria', { n: i + 1, label: s.short })}
            >
              {i + 1}
              {i === stepIndex && <span className="stepper__label">{s.short}</span>}
            </button>
          ))}
        </div>

        <div className="lessonbar__nav">
          <button
            type="button"
            className="btn btn--ghost btn--icon"
            onClick={() => gotoStep(stepIndex - 1)}
            disabled={stepIndex === 0}
            aria-label={t('lesson.prevStepAria')}
            title={t('lesson.prevStepTitle')}
          >
            <ChevronLeft size={16} aria-hidden />
          </button>
          {stepIndex < lesson.steps.length - 1 ? (
            <button type="button" className="btn btn--primary" onClick={() => gotoStep(stepIndex + 1)} title={t('lesson.nextStepTitle')}>
              {t('lesson.next')}
              <ChevronRight size={15} aria-hidden />
            </button>
          ) : nextLesson ? (
            <Link href={`/lessons/${nextLesson.id}`} className="btn btn--primary" title={t('lesson.nextLesson')}>
              {t('lesson.nextLesson')}
              <ChevronRight size={15} aria-hidden />
            </Link>
          ) : (
            <Link href="/" className="btn btn--primary">
              {t('lesson.backToLessons')}
            </Link>
          )}
        </div>
      </div>
    </div>,
  );
}