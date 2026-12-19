import type { Catalog, Category, Lesson } from './types';
import { basicsLessons } from './basics';
import { aggregationLessons } from './aggregation';
import { joinsLessons } from './joins';
import { modifyingLessons } from './modifying';
import { schemaLessons } from './schema';
import { advancedLessons } from './advanced';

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

export function getLesson(id: string): Lesson | undefined {
  return byId.get(id);
}

export function getCategory(id: string): Category | undefined {
  return CATEGORIES.find((c) => c.id === id);
}

/** GET /api/lessons payload */
export function getCatalog(): Catalog {
  const categories = CATEGORIES.map((c) => ({
    ...c,
    lessons: LESSONS.filter((l) => l.categoryId === c.id).map((l) => ({
      id: l.id,
      title: l.title,
      summary: l.summary,
      steps: l.steps.length,
      minutes: l.minutes,
    })),
  }));
  return {
    categories,
    lessonCount: LESSONS.length,
    stepCount: LESSONS.reduce((n, l) => n + l.steps.length, 0),
  };
}

export type { Catalog, Category, Lesson };