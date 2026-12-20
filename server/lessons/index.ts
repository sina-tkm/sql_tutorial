import type {
  Block,
  BlockOverlay,
  Catalog,
  CatalogCategory,
  Category,
  CategoryOverlay,
  Lesson,
  LessonOverlay,
  Locale,
  Step,
  StepOverlay,
} from './types';
import { DEFAULT_LOCALE } from './types';
import { basicsLessons } from './basics';
import { aggregationLessons } from './aggregation';
import { joinsLessons } from './joins';
import { modifyingLessons } from './modifying';
import { schemaLessons } from './schema';
import { advancedLessons } from './advanced';
import { basicsFa } from './fa/basics';
import { aggregationFa } from './fa/aggregation';
import { joinsFa } from './fa/joins';
import { modifyingFa } from './fa/modifying';
import { schemaFa } from './fa/schema';
import { advancedFa } from './fa/advanced';
import { categoriesFa } from './fa/categories';

export const CATEGORIES: Category[] = [
  {
    id: 'basics',
    title: 'Basics',
    icon: 'book-open',
    blurb: 'Reading tables: choosing columns, filtering rows, sorting and deduplicating.',
  },
  {
    id: 'aggregation',
    title: 'Aggregation',
    icon: 'layers',
    blurb: 'Many rows, one answer: COUNT, SUM, GROUP BY and filtering groups.',
  },
  {
    id: 'joins',
    title: 'Joins',
    icon: 'route',
    blurb: 'Gluing tables together: inner, outer, cross and self joins.',
  },
  {
    id: 'modifying',
    title: 'Modifying Data',
    icon: 'copy',
    blurb: 'Writing data: INSERT, UPDATE and DELETE — with the safety rails.',
  },
  {
    id: 'schema',
    title: 'Schema',
    icon: 'box',
    blurb: 'Designing the database: tables, constraints, migrations and indexes.',
  },
  {
    id: 'advanced',
    title: 'Advanced',
    icon: 'sparkle',
    blurb: 'The powerful stuff: subqueries, CTEs, windows, sets, CASE and transactions.',
  },
];

export const LESSONS: Lesson[] = [
  ...basicsLessons,
  ...aggregationLessons,
  ...joinsLessons,
  ...modifyingLessons,
  ...schemaLessons,
  ...advancedLessons,
];

const byId = new Map(LESSONS.map((l) => [l.id, l]));

// ---------------------------------------------------------------------------
// Localization — English lessons are the source; overlays replace prose only.
// ---------------------------------------------------------------------------

const LESSON_OVERLAYS: Record<Locale, Record<string, LessonOverlay>> = {
  en: {},
  fa: { ...basicsFa, ...aggregationFa, ...joinsFa, ...modifyingFa, ...schemaFa, ...advancedFa },
};

const CATEGORY_OVERLAYS: Record<Locale, Record<string, CategoryOverlay>> = {
  en: {},
  fa: categoriesFa,
};

function mergeBlock(block: Block, o: BlockOverlay | undefined): Block {
  if (!o || block.type === 'code') return block;
  const next: Block = { ...block };
  if (o.text !== undefined) next.text = o.text;
  if (o.items !== undefined) next.items = o.items;
  if (o.value !== undefined) next.value = o.value;
  if (o.left && block.left) next.left = { ...block.left, ...o.left };
  if (o.right && block.right) next.right = { ...block.right, ...o.right };
  return next;
}

function mergeStep(step: Step, o: StepOverlay | undefined): Step {
  if (!o) return step;
  const next: Step = { ...step, short: o.short, title: o.title, body: o.body };
  if (o.blocks && step.blocks) {
    next.blocks = step.blocks.map((b, i) => mergeBlock(b, o.blocks?.[i]));
  }
  if (step.stage) {
    const stage = { ...step.stage };
    if (o.note !== undefined) stage.note = o.note;
    if (o.captions) {
      stage.tables = stage.tables.map((t, i) => {
        const caption = o.captions?.[i];
        return caption !== undefined ? { ...t, caption } : t;
      });
    }
    if (o.linkLabels && stage.links) {
      stage.links = stage.links.map((l, i) => {
        const label = o.linkLabels?.[i];
        return label !== undefined ? { ...l, label } : l;
      });
    }
    next.stage = stage;
  }
  return next;
}

/** Replace English prose with the overlay for `locale` (no-op when absent). */
export function localizeLesson(lesson: Lesson, locale: Locale): Lesson {
  const ov = LESSON_OVERLAYS[locale][lesson.id];
  if (!ov) return lesson;
  return {
    ...lesson,
    title: ov.title,
    summary: ov.summary,
    goals: lesson.goals.map((g, i) => (ov.goals[i] !== undefined ? { ...g, text: ov.goals[i] } : g)),
    steps: lesson.steps.map((s, i) => mergeStep(s, ov.steps[i])),
  };
}

export function getLesson(id: string, locale: Locale = DEFAULT_LOCALE): Lesson | undefined {
  const lesson = byId.get(id);
  return lesson ? localizeLesson(lesson, locale) : undefined;
}

export function getCategory(id: string, locale: Locale = DEFAULT_LOCALE): Category | undefined {
  const category = CATEGORIES.find((c) => c.id === id);
  if (!category) return undefined;
  const ov = CATEGORY_OVERLAYS[locale][id];
  return ov ? { ...category, ...ov } : category;
}

/** GET /api/lessons payload */
export function getCatalog(locale: Locale = DEFAULT_LOCALE): Catalog {
  const categories: CatalogCategory[] = CATEGORIES.map((c) => {
    const catOv = CATEGORY_OVERLAYS[locale][c.id];
    return {
      id: c.id,
      icon: c.icon,
      title: catOv?.title ?? c.title,
      blurb: catOv?.blurb ?? c.blurb,
      lessons: LESSONS.filter((l) => l.categoryId === c.id).map((l) => {
        const ov = LESSON_OVERLAYS[locale][l.id];
        return {
          id: l.id,
          title: ov?.title ?? l.title,
          summary: ov?.summary ?? l.summary,
          steps: l.steps.length,
          minutes: l.minutes,
        };
      }),
    };
  });
  return {
    categories,
    lessonCount: LESSONS.length,
    stepCount: LESSONS.reduce((n, l) => n + l.steps.length, 0),
  };
}

export type { Catalog, Category, Lesson, Locale };