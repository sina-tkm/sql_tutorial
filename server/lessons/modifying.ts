import type { Lesson } from './types';
import { clone, col, result, table, where } from './seed';

const status = col('orders', 'status');
const qty = col('orders', 'quantity');

export const modifyingLessons: Lesson[] = [
  // ---------------------------------------------------------------- INSERT
  {
    id: 'insert',
    title: 'INSERT: Adding Rows',
    summary:
      'INSERT adds new rows to a table — with or without an explicit column list, one row or many at a time.',
    categoryId: 'modifying',
    minutes: 6,
    goals: [
      { text: 'Add a single row with INSERT … VALUES', step: 2 },
      { text: 'Insert into selected columns only', step: 3 },
      { text: 'Insert several rows in one statement', step: 4 },
    ],
    query:
      "INSERT INTO customers (id, name, country, city)\nVALUES (8, 'Hugo', 'Germany', 'Hamburg');",
    tables: ['customers'],
    steps: [
      {
        short: 'The table',
        kind: 'concept',
        title: 'A table you can grow',
        body: [
          'So far every statement only **read** data. `INSERT` is the first one that **writes**: it appends a new row.',
          'Here is `customers` before — 7 rows.',
        ],
        stage: {
          tables: [table('customers')],
          note: '7 rows',
        },
      },
      {
        short: 'Add a row',
        kind: 'how',
        title: 'INSERT … VALUES',
        body: [
          'List the columns, then the values **in the same order**. The new row joins the table — and every SELECT from now on sees it.',
        ],
        query:
          "INSERT INTO customers (id, name, country, city)\nVALUES (8, 'Hugo', 'Germany', 'Hamburg');",
        stage: {
          tables: [
            (() => {
              const t = table('customers');
              t.rows.push([8, 'Hugo', 'Germany', 'Hamburg']);
              t.states = [...(t.states ?? []), 'new'];
              return t;
            })(),
          ],
          note: 'row 8 arrives — highlighted as new',
        },
      },
      {
        short: 'Some columns',
        kind: 'example',
        title: 'Insert into selected columns',
        body: [
          'You do not have to fill every column: omit one and it gets its **DEFAULT** or `NULL`.',
          'Ivy is added with only name and country — her `city` stays NULL. (Omitting the column list entirely requires values for **all** columns, in table order.)',
        ],
        query: "INSERT INTO customers (id, name, country)\nVALUES (9, 'Ivy', 'Austria');",
        stage: {
          tables: [
            (() => {
              const t = table('customers');
              t.rows.push([9, 'Ivy', 'Austria', null]);
              t.states = [...(t.states ?? []), 'new'];
              return t;
            })(),
          ],
          note: 'city is NULL — not provided',
        },
      },
      {
        short: 'Many rows',
        kind: 'example',
        title: 'Several rows, one statement',
        body: [
          'Multiple `VALUES` tuples insert many rows in a single statement — faster than one INSERT per row.',
        ],
        query:
          "INSERT INTO customers (id, name, country, city)\nVALUES\n  (10, 'Jonas', 'Sweden', 'Stockholm'),\n  (11, 'Ines',  'Portugal', 'Lisbon');",
        stage: {
          tables: [
            (() => {
              const t = table('customers');
              t.rows.push([10, 'Jonas', 'Sweden', 'Stockholm'], [11, 'Ines', 'Portugal', 'Lisbon']);
              t.states = [...(t.states ?? []), 'new', 'new'];
              return t;
            })(),
          ],
          note: '2 new rows in one statement',
        },
      },
      {
        short: 'Pitfalls',
        kind: 'problem',
        title: 'Keys and constraints bite',
        body: [
          'The `id` column is the PRIMARY KEY — inserting a duplicate id is rejected. So is any value that breaks a constraint (NOT NULL, UNIQUE, CHECK, FOREIGN KEY).',
        ],
        blocks: [
          {
            type: 'callout',
            tone: 'warning',
            text: 'INSERT INTO customers (id, …) VALUES (1, …) fails — id 1 (Alice) already exists. Let the database assign ids (AUTOINCREMENT) or pick fresh ones.',
          },
        ],
      },
      {
        short: 'Recap',
        kind: 'recap',
        title: 'Recap',
        body: ['INSERT appends rows; constraints are the bouncer at the door.'],
        blocks: [
          {
            type: 'checklist',
            items: [
              'INSERT INTO t (cols) VALUES (values) — order must match the column list',
              'Omitted columns get DEFAULT or NULL',
              'Multiple VALUES tuples = one statement, many rows',
              'PRIMARY KEY / UNIQUE / NOT NULL / CHECK / FK are enforced',
            ],
          },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- UPDATE
  {
    id: 'update',
    title: 'UPDATE: Changing Rows',
    summary:
      'UPDATE rewrites existing rows: find them with WHERE, then SET the new values — without WHERE, everything changes.',
    categoryId: 'modifying',
    minutes: 6,
    goals: [
      { text: 'Target rows with WHERE before updating', step: 1 },
      { text: 'Set new values in one or more columns', step: 2 },
      { text: 'See why UPDATE without WHERE is dangerous', step: 4 },
    ],
    query: "UPDATE orders\nSET status = 'shipped'\nWHERE id = 3;",
    tables: ['orders'],
    steps: [
      {
        short: 'Find first',
        kind: 'concept',
        title: 'UPDATE is WHERE-first',
        body: [
          'An update without a target is chaos, so the habit is: **SELECT the rows first**, confirm, then turn it into an UPDATE.',
          'Goal: order #3 (Bruno’s pending order) has now been shipped.',
        ],
        stage: {
          tables: [
            (() => {
              const t = table('orders');
              return { ...t, states: t.rows.map((_, i) => (i === 2 ? ('match' as const) : ('dim' as const))) };
            })(),
          ],
          note: 'WHERE id = 3 picks exactly one row',
        },
      },
      {
        short: 'Set values',
        kind: 'how',
        title: 'SET the new value',
        body: [
          "The `SET` clause rewrites the matched rows: `status` becomes 'shipped'. The old value is replaced in place — the row keeps its identity.",
        ],
        query: "UPDATE orders\nSET status = 'shipped'\nWHERE id = 3;",
        stage: {
          tables: [
            (() => {
              const t = table('orders');
              t.rows[2][status] = 'shipped';
              t.states = t.rows.map((_, i) => (i === 2 ? ('changed' as const) : ('normal' as const)));
              return t;
            })(),
          ],
          note: "order #3: pending → shipped (changed cells flash)",
        },
      },
      {
        short: 'Several columns',
        kind: 'example',
        title: 'Update multiple columns at once',
        body: [
          'One SET list can change several columns — and expressions are allowed (`quantity = quantity + 1`).',
        ],
        query:
          "UPDATE orders\nSET status = 'shipped',\n    quantity = quantity + 1\nWHERE status = 'pending';",
        stage: {
          tables: [
            (() => {
              const t = table('orders');
              const pending = where(t, (r) => r[status] === 'pending');
              pending.forEach((i) => {
                t.rows[i][status] = 'shipped';
                t.rows[i][qty] = Number(t.rows[i][qty]) + 1;
              });
              t.states = t.rows.map((_, i) => (pending.includes(i) ? ('changed' as const) : ('normal' as const)));
              return t;
            })(),
          ],
          note: '3 pending rows → shipped, quantities +1',
        },
      },
      {
        short: 'No WHERE!',
        kind: 'problem',
        title: 'UPDATE without WHERE hits everything',
        body: [
          'Drop the WHERE and **every row** matches — the whole table is rewritten. There is no undo outside a transaction.',
        ],
        blocks: [
          {
            type: 'callout',
            tone: 'warning',
            text: "UPDATE orders SET status = 'shipped';  -- every order is now shipped, including the cancelled one. Wrap risky updates in BEGIN … COMMIT so you can ROLLBACK.",
          },
          {
            type: 'code',
            lang: 'sql',
            lines: [
              'BEGIN;',
              "UPDATE orders SET status = 'shipped';",
              '-- oops. Undo everything:',
              'ROLLBACK;',
            ],
          },
        ],
        stage: {
          tables: [
            (() => {
              const t = table('orders');
              t.rows = t.rows.map((r) => [...r]);
              t.states = t.rows.map(() => 'changed' as const);
              return t;
            })(),
          ],
          note: 'all 9 rows changed — that is what “no WHERE” means',
        },
      },
      {
        short: 'Recap',
        kind: 'recap',
        title: 'Recap',
        body: ['UPDATE = SELECT (the WHERE) + SET (the new values). Run the SELECT first.'],
        blocks: [
          {
            type: 'checklist',
            items: [
              'UPDATE t SET col = value WHERE condition',
              'Multiple columns: SET a = 1, b = 2',
              'Expressions allowed: SET qty = qty + 1',
              'No WHERE = every row — use a transaction',
            ],
          },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- DELETE
  {
    id: 'delete',
    title: 'DELETE: Removing Rows',
    summary:
      'DELETE removes whole rows that match a condition — row by row, permanently (unless a transaction saves you).',
    categoryId: 'modifying',
    minutes: 5,
    goals: [
      { text: 'Delete matched rows with WHERE', step: 2 },
      { text: 'Delete several rows at once', step: 3 },
      { text: 'Know the difference between DELETE and dropping the table', step: 4 },
    ],
    query: "DELETE FROM orders\nWHERE status = 'cancelled';",
    tables: ['orders'],
    steps: [
      {
        short: 'Find first',
        kind: 'concept',
        title: 'Same drill: find, then remove',
        body: [
          'DELETE works exactly like UPDATE, except the matched rows **leave the table** instead of changing.',
          'Goal: clean up the cancelled order.',
        ],
        stage: {
          tables: [
            (() => {
              const t = table('orders');
              return { ...t, states: t.rows.map((_, i) => (i === 4 ? ('match' as const) : ('dim' as const))) };
            })(),
          ],
          note: "WHERE status = 'cancelled' → order #5",
        },
      },
      {
        short: 'Remove',
        kind: 'how',
        title: 'The row is gone',
        body: [
          'The cancelled order animates out — 9 rows become 8. Deleted rows do not come back on their own.',
        ],
        query: "DELETE FROM orders\nWHERE status = 'cancelled';",
        stage: {
          tables: [
            (() => {
              const t = table('orders');
              const keepIdx = t.rows.map((_, i) => i).filter((i) => t.rows[i][status] !== 'cancelled');
              const c = clone(t);
              c.rows = keepIdx.map((i) => t.rows[i]);
              c.states = keepIdx.map(() => 'normal');
              return c;
            })(),
          ],
          note: '8 rows remain',
        },
      },
      {
        short: 'Many rows',
        kind: 'example',
        title: 'DELETE matches many rows too',
        body: [
          'The WHERE can match any number of rows. Here all **pending** orders go — ids 3, 7 and 9.',
        ],
        query: "DELETE FROM orders\nWHERE status = 'pending';",
        stage: {
          tables: [
            (() => {
              const t = table('orders');
              const keepIdx = t.rows.map((_, i) => i).filter((i) => t.rows[i][status] !== 'pending');
              const c = clone(t);
              c.rows = keepIdx.map((i) => t.rows[i]);
              c.states = keepIdx.map(() => 'normal');
              return c;
            })(),
          ],
          note: '3 rows removed, 6 remain',
        },
      },
      {
        short: 'DELETE all',
        kind: 'problem',
        title: 'DELETE FROM t  (no WHERE)',
        body: [
          'Without WHERE, **every row** is deleted — but the table itself (its shape, indexes, constraints) survives. `DROP TABLE` removes the whole thing instead.',
          'SQLite has no TRUNCATE; `DELETE FROM t` is the equivalent.',
        ],
        blocks: [
          {
            type: 'compare',
            left: { title: 'DELETE FROM orders;', lines: ['removes all rows', 'table + schema remain', 'can be rolled back in a transaction'] },
            right: { title: 'DROP TABLE orders;', lines: ['removes rows AND the table', 'nothing left to query', 'permanent'] },
          },
        ],
        stage: {
          tables: [
            {
              ...table('orders'),
              rows: [],
              states: [],
              caption: 'empty — structure intact',
            },
          ],
        },
      },
      {
        short: 'Recap',
        kind: 'recap',
        title: 'Recap',
        body: ['DELETE removes rows, DROP removes the table — and WHERE is your seatbelt in both cases.'],
        blocks: [
          {
            type: 'checklist',
            items: [
              'DELETE FROM t WHERE condition removes matched rows',
              'No WHERE = all rows (table survives)',
              'DROP TABLE removes rows + structure',
              'Transactions (BEGIN/ROLLBACK) are the safety net',
            ],
          },
        ],
      },
    ],
  },
];