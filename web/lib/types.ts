/**
 * Client-side mirror of server/lessons/types.ts.
 * Kept in sync by hand — the API returns exactly these shapes.
 */

export type Cell = string | number | null;

export type RowState = 'normal' | 'match' | 'dim' | 'new' | 'changed' | 'removed';

export interface TableSnap {
  name: string;
  columns: string[];
  rows: Cell[][];
  states?: RowState[];
  groups?: number[];
  result?: boolean;
  caption?: string;
  keyCols?: number[];
}

export interface StageLink {
  from: [number, number];
  to: [number, number];
  fromCol?: number;
  toCol?: number;
  label?: string;
  dashed?: boolean;
}

export interface Stage {
  tables: TableSnap[];
  links?: StageLink[];
  note?: string;
}

export type StepKind = 'concept' | 'how' | 'example' | 'problem' | 'tradeoff' | 'recap';

export interface Block {
  type: 'callout' | 'code' | 'checklist' | 'number' | 'compare';
  tone?: 'insight' | 'tip' | 'warning';
  text?: string;
  lang?: string;
  lines?: string[];
  items?: string[];
  value?: string;
  left?: { title: string; lines: string[] };
  right?: { title: string; lines: string[] };
}

export interface Step {
  short: string;
  kind: StepKind;
  title: string;
  body: string[];
  blocks?: Block[];
  query?: string;
  stage?: Stage;
}

export interface Goal {
  text: string;
  step: number;
}

export interface Lesson {
  id: string;
  title: string;
  summary: string;
  categoryId: string;
  minutes: number;
  goals: Goal[];
  query: string;
  tables: string[];
  steps: Step[];
}

export interface CatalogLesson {
  id: string;
  title: string;
  summary: string;
  steps: number;
  minutes: number;
}

export interface CatalogCategory {
  id: string;
  title: string;
  icon: string;
  blurb: string;
  lessons: CatalogLesson[];
}

export interface Catalog {
  categories: CatalogCategory[];
  lessonCount: number;
  stepCount: number;
}

export interface QueryRowResult {
  ok: true;
  kind: 'rows';
  columns: string[];
  rows: Record<string, unknown>[];
  truncated: boolean;
}

export interface QueryWriteResult {
  ok: true;
  kind: 'write';
  changes: number;
  lastInsertRowid: number;
}

export interface QueryError {
  ok: false;
  error: string;
}

export type QueryResult = QueryRowResult | QueryWriteResult | QueryError;