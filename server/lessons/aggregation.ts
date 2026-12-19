import type { Cell, Lesson } from './types';
import { col, result, table, where } from './seed';

const qty = col('orders', 'quantity');
const status = col('orders', 'status');
const custId = col('orders', 'customer_id');
const dept = col('employees', 'department');

export const aggregationLessons: Lesson[] = [
  // ------------------------------------------------------------ AGGREGATES
  {
    id: 'aggregates',
    title: 'COUNT, SUM, AVG, MIN & MAX',
    summary:
      'Aggregate functions squeeze many rows into one value: how many, how much, how high, how low.',
    categoryId: 'aggregation',
    minutes: 7,
    goals: [
      { text: 'Count rows with COUNT', step: 2 },
      { text: 'Add values up with SUM and average them with AVG', step: 3 },
      { text: 'Find extremes with MIN and MAX', step: 4 },
      { text: 'Know how aggregates treat NULL', step: 5 },
    ],
    query:
      'SELECT COUNT(*) AS total_orders,\n       SUM(quantity) AS total_units\nFROM orders;',
    tables: ['orders'],
    steps: [
      {
        short: 'Many rows, one number',
        kind: 'concept',
        title: 'Aggregation',
        body: [
          'An **aggregate function** takes many rows as input and returns a **single value**: a count, a total, an average, an extreme.',
          'We will build three of them on the `orders` table.',
        ],
        stage: {
          tables: [table('orders')],
          note: '9 rows — what do they add up to?',
        },
      },
      {
        short: 'COUNT',
        kind: 'how',
        title: 'COUNT(*) — how many rows?',
        body: [
          '`COUNT(*)` counts **rows**, whatever their contents. Every row in the table gets counted once.',
        ],
        query: 'SELECT COUNT(*) AS total_orders\nFROM orders;',
        stage: {
          tables: [
            (() => {
              const t = table('orders');
              return { ...t, states: t.rows.map(() => 'match' as const), caption: 'all 9 rows counted' };
            })(),
            result(['total_orders'], [[9]]),
          ],
        },
      },
      {
        short: 'SUM',
        kind: 'how',
        title: 'SUM(quantity) — how much?',
        body: [
          '`SUM` adds up one numeric column across all rows: 1 + 2 + 1 + 1 + 1 + 2 + 3 + 1 + 1 = **13 units**.',
          'The rows collapse into a single value — that is the whole idea of aggregation.',
        ],
        query: 'SELECT SUM(quantity) AS total_units\nFROM orders;',
        stage: {
          tables: [
            { ...table('orders'), keyCols: [qty], caption: 'this column gets added up' },
            result(['total_units'], [[13]]),
          ],
          note: '9 rows in → 1 row out',
        },
      },
      {
        short: 'AVG / MIN / MAX',
        kind: 'example',
        title: 'Averages and extremes',
        body: [
          '`AVG` divides the sum by the number of **non-null** values (13 ÷ 9 ≈ 1.44). `MIN` and `MAX` pick the smallest and largest value.',
        ],
        query:
          'SELECT AVG(quantity) AS avg_qty,\n       MIN(quantity) AS smallest,\n       MAX(quantity) AS largest\nFROM orders;',
        stage: {
          tables: [
            result(
              ['avg_qty', 'smallest', 'largest'],
              [[1.44, 1, 3]],
              'one row, three answers',
            ),
          ],
        },
      },
      {
        short: 'NULLs',
        kind: 'problem',
        title: 'Aggregates skip NULL',
        body: [
          'Aggregates **ignore NULLs**. `COUNT(*)` counts rows, but `COUNT(col)` counts only rows where `col` is not NULL — a subtle but important difference.',
          '`employees.manager_id` is NULL for the two bosses, so `COUNT(manager_id)` = 4, not 6.',
        ],
        query:
          'SELECT COUNT(*) AS everyone,\n       COUNT(manager_id) AS with_a_manager\nFROM employees;',
        stage: {
          tables: [
            (() => {
              const t = table('employees');
              return {
                ...t,
                keyCols: [col('employees', 'manager_id')],
                states: t.rows.map((r) => (r[col('employees', 'manager_id')] === null ? ('dim' as const) : ('match' as const))),
                caption: 'NULL manager_id rows are skipped by COUNT(manager_id)',
              };
            })(),
            result(['everyone', 'with_a_manager'], [[6, 4]]),
          ],
        },
      },
      {
        short: 'Recap',
        kind: 'recap',
        title: 'Recap',
        body: ['Aggregates turn many rows into one value — and they never count NULL.'],
        blocks: [
          {
            type: 'checklist',
            items: [
              'COUNT(*) counts rows; COUNT(col) counts non-null values',
              'SUM / AVG work on numbers and skip NULL',
              'MIN / MAX find extremes (also work on text and dates)',
            ],
          },
        ],
      },
    ],
  },

  // -------------------------------------------------------------- GROUP BY
  {
    id: 'group-by',
    title: 'GROUP BY: One Row Per Group',
    summary:
      'GROUP BY splits rows into families that share a value, then runs the aggregates once per family.',
    categoryId: 'aggregation',
    minutes: 8,
    goals: [
      { text: 'Split rows into groups by a column value', step: 2 },
      { text: 'Aggregate each group separately', step: 3 },
      { text: 'Group by more than one column', step: 4 },
      { text: 'Respect the GROUP BY column rule', step: 5 },
    ],
    query:
      'SELECT status,\n       COUNT(*) AS orders,\n       SUM(quantity) AS units\nFROM orders\nGROUP BY status;',
    tables: ['orders', 'employees'],
    steps: [
      {
        short: 'The idea',
        kind: 'concept',
        title: 'From one total to many',
        body: [
          'Plain aggregates give **one** answer for the whole table. `GROUP BY` asks a better question: *one answer **per value***.',
          '“How many orders of each status?” — that is one count per status value.',
        ],
        stage: {
          tables: [table('orders')],
          note: 'group these 9 rows by status',
        },
      },
      {
        short: 'Color the groups',
        kind: 'how',
        title: 'Rows with the same value form a group',
        body: [
          '`GROUP BY status` sorts the rows into families: every `shipped` row together, every `pending` row together, the lone `cancelled` row by itself.',
        ],
        query: 'SELECT status\nFROM orders\nGROUP BY status;',
        stage: {
          tables: [
            (() => {
              const t = table('orders');
              const groups = t.rows.map((r) => ['shipped', 'pending', 'cancelled'].indexOf(String(r[status])));
              return { ...t, keyCols: [status], groups };
            })(),
          ],
          note: 'same color = same group',
        },
      },
      {
        short: 'Collapse',
        kind: 'how',
        title: 'Each group becomes one row',
        body: [
          'Now the aggregates run **inside each group**: shipped → 5 orders / 7 units, pending → 3 / 5, cancelled → 1 / 1.',
        ],
        query:
          'SELECT status,\n       COUNT(*) AS orders,\n       SUM(quantity) AS units\nFROM orders\nGROUP BY status;',
        stage: {
          tables: [
            result(
              ['status', 'orders', 'units'],
              [
                ['shipped', 5, 7],
                ['pending', 3, 5],
                ['cancelled', 1, 1],
              ],
              '3 groups → 3 result rows',
            ),
          ],
        },
      },
      {
        short: 'Multiple columns',
        kind: 'example',
        title: 'GROUP BY department',
        body: [
          'Any column can drive the grouping. Here each **department** of employees becomes a group, with its headcount and total salary.',
        ],
        query:
          'SELECT department,\n       COUNT(*) AS headcount,\n       SUM(salary) AS payroll\nFROM employees\nGROUP BY department;',
        stage: {
          tables: [
            (() => {
              const t = table('employees');
              const groups = t.rows.map((r) => ['Engineering', 'Sales', 'Support'].indexOf(String(r[dept])));
              return { ...t, keyCols: [dept], groups };
            })(),
            result(
              ['department', 'headcount', 'payroll'],
              [
                ['Engineering', 3, 23500],
                ['Sales', 2, 14000],
                ['Support', 1, 5000],
              ],
            ),
          ],
        },
      },
      {
        short: 'The rule',
        kind: 'problem',
        title: 'The GROUP BY column rule',
        body: [
          'Every column in the SELECT list must be **either grouped or aggregated**. Selecting a raw column that is not in `GROUP BY` is ambiguous — which row of the group should it show?',
          'SQLite is lenient here; standard SQL (and Postgres, MySQL strict mode) rejects it.',
        ],
        blocks: [
          {
            type: 'compare',
            left: { title: '✔ valid', lines: ['SELECT status, COUNT(*)', 'FROM orders GROUP BY status;'] },
            right: { title: '✘ ambiguous', lines: ['SELECT status, order_date, COUNT(*)', 'FROM orders GROUP BY status;'] },
          },
        ],
      },
      {
        short: 'Recap',
        kind: 'recap',
        title: 'Recap',
        body: ['GROUP BY = split into families, then aggregate each family into one row.'],
        blocks: [
          {
            type: 'checklist',
            items: [
              'GROUP BY col creates one group per distinct value',
              'Aggregates run per group, not per table',
              'Selected columns must be grouped or aggregated',
              'GROUP BY several columns → one group per combination',
            ],
          },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- HAVING
  {
    id: 'having',
    title: 'HAVING: Filtering Groups',
    summary:
      'WHERE filters rows before grouping; HAVING filters the groups after — the place for conditions on aggregates.',
    categoryId: 'aggregation',
    minutes: 7,
    goals: [
      { text: 'Filter groups with an aggregate condition', step: 2 },
      { text: 'Explain WHERE vs HAVING', step: 3 },
      { text: 'Combine WHERE and HAVING in one query', step: 4 },
    ],
    query:
      'SELECT customer_id, COUNT(*) AS orders\nFROM orders\nGROUP BY customer_id\nHAVING COUNT(*) > 1;',
    tables: ['orders'],
    steps: [
      {
        short: 'Groups first',
        kind: 'concept',
        title: 'Group, then decide',
        body: [
          'Sometimes a condition is about a **group**, not a row: “customers who ordered **more than once**”.',
          'First `GROUP BY customer_id` — customer 1 has 3 orders, customer 2 has 2, everyone else has 1.',
        ],
        query:
          'SELECT customer_id, COUNT(*) AS orders\nFROM orders\nGROUP BY customer_id;',
        stage: {
          tables: [
            (() => {
              const t = table('orders');
              const counts: Record<number, number> = {};
              t.rows.forEach((r) => {
                const k = Number(r[custId]);
                counts[k] = (counts[k] ?? 0) + 1;
              });
              const res: Cell[][] = Object.entries(counts).map(([k, v]) => [Number(k), v]);
              return result(['customer_id', 'orders'], res, 'one row per customer');
            })(),
          ],
        },
      },
      {
        short: 'Filter groups',
        kind: 'how',
        title: 'HAVING COUNT(*) > 1',
        body: [
          '`HAVING` applies a condition **to each group** after the aggregates are computed. Groups with only one order drop out.',
        ],
        query:
          'SELECT customer_id, COUNT(*) AS orders\nFROM orders\nGROUP BY customer_id\nHAVING COUNT(*) > 1;',
        stage: {
          tables: [
            (() => {
              const t = table('orders');
              const counts: Record<number, number> = {};
              t.rows.forEach((r) => {
                const k = Number(r[custId]);
                counts[k] = (counts[k] ?? 0) + 1;
              });
              const res: Cell[][] = Object.entries(counts).map(([k, v]) => [Number(k), v]);
              return {
                ...result(['customer_id', 'orders'], res),
                states: res.map((r) => (Number(r[1]) > 1 ? ('match' as const) : ('dim' as const))),
                caption: 'groups with >1 order stay, single-order groups fade',
              };
            })(),
          ],
          note: 'customers 1 and 2 are repeat buyers',
        },
      },
      {
        short: 'WHERE vs HAVING',
        kind: 'tradeoff',
        title: 'Two filters, two moments',
        body: [
          '`WHERE` runs **before** grouping — it sees individual rows and cannot use aggregates.',
          '`HAVING` runs **after** grouping — it sees groups and is where aggregate conditions live.',
        ],
        blocks: [
          {
            type: 'compare',
            left: { title: 'WHERE — per row, before grouping', lines: ["WHERE status = 'shipped'", 'cannot say COUNT(*) > 1'] },
            right: { title: 'HAVING — per group, after grouping', lines: ['HAVING COUNT(*) > 1', 'uses aggregate results'] },
          },
        ],
        query:
          "SELECT customer_id, COUNT(*) AS orders\nFROM orders\nWHERE status = 'shipped'   -- rows first\nGROUP BY customer_id\nHAVING COUNT(*) >= 2;      -- groups after",
      },
      {
        short: 'Both together',
        kind: 'example',
        title: 'Shipped orders, repeat customers',
        body: [
          'The pipeline: `WHERE` trims rows → `GROUP BY` forms families → aggregates compute → `HAVING` prunes families.',
          'Query: *which customers had at least 2 **shipped** orders?* Only customer 1 (3 shipped orders) survives.',
        ],
        query:
          "SELECT customer_id, COUNT(*) AS shipped_orders\nFROM orders\nWHERE status = 'shipped'\nGROUP BY customer_id\nHAVING COUNT(*) >= 2;",
        stage: {
          tables: (() => {
            const t = table('orders');
            const shipped = where(t, (r) => r[status] === 'shipped');
            const counts: Record<number, number> = {};
              shipped.forEach((i) => {
                const k = Number(t.rows[i][custId]);
                counts[k] = (counts[k] ?? 0) + 1;
              });
              const res: Cell[][] = Object.entries(counts)
                .filter(([, v]) => v >= 2)
                .map(([k, v]) => [Number(k), v]);
              return [
                {
                  ...t,
                  keyCols: [custId],
                  states: t.rows.map((_, i) => (shipped.includes(i) ? ('match' as const) : ('dim' as const))),
                  caption: 'WHERE keeps shipped rows only',
                },
                result(['customer_id', 'shipped_orders'], res, 'HAVING keeps groups with ≥2'),
              ];
          })(),
        },
      },
      {
        short: 'Recap',
        kind: 'recap',
        title: 'Recap',
        body: ['Row conditions go in WHERE, group conditions go in HAVING — in that order of execution.'],
        blocks: [
          {
            type: 'checklist',
            items: [
              'Execution order: FROM → WHERE → GROUP BY → aggregates → HAVING → SELECT',
              'WHERE cannot use aggregates; HAVING can',
              'Both can appear together — they filter at different stages',
            ],
          },
        ],
      },
    ],
  },
];