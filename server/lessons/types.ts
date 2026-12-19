/**
 * Shared lesson content contract.
 *
 * The server owns the canonical lesson data (server/lessons/*) and serves it
 * through /api/lessons. The web app mirrors these types in web/lib/types.ts
 * and renders whatever the API returns. Everything here must stay JSON
 * serializable — snapshots are shipped to the browser as-is.
 */

export type Cell = string | number | null;

/** Per-row visual state used by the animation stage. */
export type RowState =
  | 'normal'
  | 'match' // highlighted: passes the current predicate
  | 'dim' // faded: filtered out / not relevant
  | 'new' // freshly inserted
  | 'changed' // cell values were modified
  | 'removed';

export interface TableSnap {
  /** table or alias name shown in the header, e.g. "employees a" */
  name: string;
  columns: string[];
  rows: Cell[][];
  /** per-row state aligned with rows; missing entries mean 'normal' */
  states?: RowState[];
  /** group id per row (GROUP BY / window partitions); rendered with palette colors */
  groups?: number[];
  /** true for computed/output tables — styled as a result card */
  result?: boolean;
  /** short caption under the table */
  caption?: string;
  /** column indexes to visually emphasize (e.g. the joined key) */
  keyCols?: number[];
}

/** A drawn connection between two rows (JOIN / subquery references). */
export interface StageLink {
  from: [tableIndex: number, rowIndex: number];
  to: [tableIndex: number, rowIndex: number];
  /** column index the line should leave/arrive at (defaults to keyCols[0] or 0) */
  fromCol?: number;
  toCol?: number;
  label?: string;
  /** dashed = hypothetical / not matched */
  dashed?: boolean;
}

export interface Stage {
  tables: TableSnap[];
  links?: StageLink[];
  /** caption rendered under the visualization */
  note?: string;
}

export type StepKind =
  | 'concept'
  | 'how'
  | 'example'
  | 'problem'
  | 'tradeoff'
  | 'recap';

export interface Block {
  type: 'callout' | 'code' | 'checklist' | 'number' | 'compare';
  tone?: 'insight' | 'tip' | 'warning';
  text?: string;
  lang?: string;
  lines?: string[];
  items?: string[];
  value?: string;
  /** compare: two labeled sides */
  left?: { title: string; lines: string[] };
  right?: { title: string; lines: string[] };
}

export interface Step {
  /** short label shown on the stepper pill */
  short: string;
  kind: StepKind;
  title: string;
  /** paragraphs; **double asterisks** render as bold */
  body: string[];
  blocks?: Block[];
  /** SQL shown in the query bar for this step */
  query?: string;
  /** the animated visualization for this step */
  stage?: Stage;
}

export interface Goal {
  text: string;
  /** 1-based step index this goal is achieved in */
  step: number;
}

export interface Lesson {
  id: string;
  title: string;
  summary: string;
  categoryId: string;
  minutes: number;
  goals: Goal[];
  /** headline example query — pre-filled in the Try-it editor */
  query: string;
  /** sample tables this lesson uses (shown in the Try-it editor) */
  tables: string[];
  steps: Step[];
}

export interface Category {
  id: string;
  title: string;
  /** lucide icon name */
  icon: string;
  blurb: string;
}

/** Shape returned by GET /api/lessons */
export interface CatalogLesson {
  id: string;
  title: string;
  summary: string;
  steps: number;
  minutes: number;
}

export interface CatalogCategory extends Category {
  lessons: CatalogLesson[];
}

export interface Catalog {
  categories: CatalogCategory[];
  lessonCount: number;
  stepCount: number;
}