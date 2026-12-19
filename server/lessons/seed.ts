import type { Cell, TableSnap } from './types';

/**
 * The sample dataset. Single source of truth for:
 *  - lesson animation snapshots (TableSnap builders below)
 *  - the in-memory SQLite database seeded by the /api/query playground
 *    (server/db/seed.ts generates the DDL + INSERTs from these same rows)
 */

export interface SeedTable {
  name: string;
  columns: { name: string; type: string; pk?: boolean }[];
  rows: Cell[][];
}

export const SEED: SeedTable[] = [
  {
    name: 'customers',
    columns: [
      { name: 'id', type: 'INTEGER', pk: true },
      { name: 'name', type: 'TEXT' },
      { name: 'country', type: 'TEXT' },
      { name: 'city', type: 'TEXT' },
    ],
    rows: [
      [1, 'Alice', 'Germany', 'Berlin'],
      [2, 'Bruno', 'France', 'Paris'],
      [3, 'Chloe', 'Germany', 'Munich'],
      [4, 'Diego', 'Spain', 'Madrid'],
      [5, 'Elena', 'Italy', 'Rome'],
      [6, 'Farid', 'France', 'Lyon'],
      [7, 'Gita', 'India', 'Delhi'],
    ],
  },
  {
    name: 'products',
    columns: [
      { name: 'id', type: 'INTEGER', pk: true },
      { name: 'name', type: 'TEXT' },
      { name: 'category', type: 'TEXT' },
      { name: 'price', type: 'INTEGER' },
    ],
    rows: [
      [1, 'Laptop', 'Electronics', 999],
      [2, 'Mouse', 'Electronics', 29],
      [3, 'Keyboard', 'Electronics', 59],
      [4, 'Desk', 'Furniture', 199],
      [5, 'Chair', 'Furniture', 129],
      [6, 'Lamp', 'Furniture', 39],
    ],
  },
  {
    name: 'orders',
    columns: [
      { name: 'id', type: 'INTEGER', pk: true },
      { name: 'customer_id', type: 'INTEGER' },
      { name: 'product_id', type: 'INTEGER' },
      { name: 'quantity', type: 'INTEGER' },
      { name: 'order_date', type: 'TEXT' },
      { name: 'status', type: 'TEXT' },
    ],
    rows: [
      [1, 1, 1, 1, '2024-01-05', 'shipped'],
      [2, 1, 3, 2, '2024-02-11', 'shipped'],
      [3, 2, 2, 1, '2024-01-09', 'pending'],
      [4, 3, 1, 1, '2024-03-02', 'shipped'],
      [5, 2, 4, 1, '2024-03-15', 'cancelled'],
      [6, 4, 5, 2, '2024-02-20', 'shipped'],
      [7, 5, 6, 3, '2024-04-01', 'pending'],
      [8, 1, 2, 1, '2024-04-12', 'shipped'],
      // intentional orphan: no customer with id 99 exists.
      // Used by the join lessons to show rows that find no match.
      [9, 99, 6, 1, '2024-04-19', 'pending'],
    ],
  },
  {
    name: 'employees',
    columns: [
      { name: 'id', type: 'INTEGER', pk: true },
      { name: 'name', type: 'TEXT' },
      { name: 'department', type: 'TEXT' },
      { name: 'salary', type: 'INTEGER' },
      { name: 'manager_id', type: 'INTEGER' },
    ],
    rows: [
      [1, 'Nora', 'Engineering', 9000, null],
      [2, 'Sam', 'Engineering', 7000, 1],
      [3, 'Priya', 'Engineering', 7500, 1],
      [4, 'Leo', 'Sales', 6000, 5],
      [5, 'Mina', 'Sales', 8000, null],
      [6, 'Omar', 'Support', 5000, 5],
    ],
  },
  {
    name: 'accounts',
    columns: [
      { name: 'id', type: 'INTEGER', pk: true },
      { name: 'name', type: 'TEXT' },
      { name: 'balance', type: 'INTEGER' },
    ],
    rows: [
      [1, 'Alice', 500],
      [2, 'Bruno', 300],
    ],
  },
];

export function seedTable(name: string): SeedTable {
  const t = SEED.find((s) => s.name === name);
  if (!t) throw new Error(`Unknown seed table: ${name}`);
  return t;
}

/** Column index helpers, e.g. col('orders', 'customer_id') === 1 */
export function col(table: string, column: string): number {
  const t = seedTable(table);
  const i = t.columns.findIndex((c) => c.name === column);
  if (i === -1) throw new Error(`Unknown column ${table}.${column}`);
  return i;
}

/** A fresh, deep-copied TableSnap for a seed table (safe to mutate per step). */
export function table(name: string, alias?: string): TableSnap {
  const t = seedTable(name);
  return {
    name: alias ? `${name} ${alias}` : name,
    columns: [...t.columns.map((c) => c.name)],
    rows: t.rows.map((r) => [...r]),
    states: t.rows.map(() => 'normal'),
  };
}

/** Shallow-structural clone of a snapshot (keeps states/groups arrays fresh). */
export function clone(t: TableSnap): TableSnap {
  return {
    ...t,
    columns: [...t.columns],
    rows: t.rows.map((r) => [...r]),
    states: t.states ? [...t.states] : undefined,
    groups: t.groups ? [...t.groups] : undefined,
    keyCols: t.keyCols ? [...t.keyCols] : undefined,
  };
}

/** Row indexes where predicate is true. */
export function where(t: TableSnap, pred: (row: Cell[]) => boolean): number[] {
  const out: number[] = [];
  t.rows.forEach((r, i) => {
    if (pred(r)) out.push(i);
  });
  return out;
}

/** Snapshot with the given rows marked 'match' (all others 'dim'). */
export function markMatch(t: TableSnap, idxs: number[]): TableSnap {
  const c = clone(t);
  c.states = c.rows.map((_, i) => (idxs.includes(i) ? 'match' : 'dim'));
  return c;
}

/** Snapshot keeping only the given rows (order preserved). */
export function keep(t: TableSnap, idxs: number[]): TableSnap {
  const c = clone(t);
  c.rows = idxs.map((i) => [...t.rows[i]]);
  c.states = idxs.map(() => 'normal');
  return c;
}

/** Snapshot with rows sorted by a column; returns the new row order too. */
export function sortBy(
  t: TableSnap,
  colIdx: number,
  dir: 'asc' | 'desc' = 'asc',
): { snap: TableSnap; order: number[] } {
  const idx = t.rows.map((_, i) => i);
  idx.sort((a, b) => {
    const va = t.rows[a][colIdx];
    const vb = t.rows[b][colIdx];
    const cmp =
      va === vb ? 0 : va === null || va === undefined ? -1 : vb === null || vb === undefined ? 1 : va < vb ? -1 : 1;
    return dir === 'asc' ? cmp : -cmp;
  });
  const c = clone(t);
  c.rows = idx.map((i) => [...t.rows[i]]);
  c.states = idx.map(() => 'normal');
  return { snap: c, order: idx };
}

/** A computed result table (kind: result) from explicit columns + rows. */
export function result(columns: string[], rows: Cell[][], caption?: string): TableSnap {
  return { name: 'result', columns, rows, result: true, caption };
}

// ---------------------------------------------------------------------------
// SQL generation for the playground database (server/db/seed.ts reuses this)
// ---------------------------------------------------------------------------

function sqlValue(v: Cell): string {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'number') return String(v);
  return `'${String(v).replace(/'/g, "''")}'`;
}

export function createTableSQL(t: SeedTable): string {
  const cols = t.columns
    .map((c) => `  ${c.name} ${c.type}${c.pk ? ' PRIMARY KEY' : ''}`)
    .join(',\n');
  return `CREATE TABLE ${t.name} (\n${cols}\n);`;
}

export function insertSQL(t: SeedTable): string {
  const names = t.columns.map((c) => c.name).join(', ');
  return t.rows
    .map((r) => `INSERT INTO ${t.name} (${names}) VALUES (${r.map(sqlValue).join(', ')});`)
    .join('\n');
}

export function fullSeedSQL(): string {
  return SEED.map((t) => `${createTableSQL(t)}\n${insertSQL(t)}`).join('\n');
}