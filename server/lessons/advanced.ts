import type { Lesson, StageLink } from './types';
import { clone, col, result, table, where } from './seed';

const qty = col('orders', 'quantity');
const status = col('orders', 'status');
const custId = col('orders', 'customer_id');
const orderDate = col('orders', 'order_date');
const salary = col('employees', 'salary');

export const advancedLessons: Lesson[] = [
  // ------------------------------------------------------------- SUBQUERIES
  {
    id: 'subqueries',
    title: 'Subqueries: Queries Inside Queries',
    summary:
      'A subquery is a query nested inside another one — compute a value or a set first, then use it to filter.',
    categoryId: 'advanced',
    minutes: 8,
    goals: [
      { text: 'Compute a scalar with an inner query', step: 2 },
      { text: 'Use it to filter the outer query', step: 3 },
      { text: 'Use IN with a subquery set', step: 4 },
    ],
    query:
      'SELECT *\nFROM orders\nWHERE quantity > (SELECT AVG(quantity) FROM orders);',
    tables: ['orders', 'customers'],
    steps: [
      {
        short: 'Two-step problem',
        kind: 'concept',
        title: '“Above average” needs the average first',
        body: [
          'Question: *which orders are bigger than the average order?* You cannot filter until you know the average — but the average is computed **from the same table**.',
          'SQL solves this by nesting: an inner query computes, an outer query filters.',
        ],
        stage: {
          tables: [table('orders')],
          note: 'target: quantity > AVG(quantity) — but what is the average?',
        },
      },
      {
        short: 'Inner query',
        kind: 'how',
        title: 'Compute the average',
        body: [
          'The inner query runs **first**, on its own: `SELECT AVG(quantity) FROM orders` → **1.44**.',
          'Because it returns a single value (a scalar), it can be used anywhere a value can.',
        ],
        query: 'SELECT AVG(quantity) FROM orders;',
        stage: {
          tables: [
            table('orders'),
            result(['AVG(quantity)'], [[1.44]], 'the inner query — one number'),
          ],
        },
      },
      {
        short: 'Outer query',
        kind: 'how',
        title: 'Filter against the result',
        body: [
          'Now the outer query compares every row’s `quantity` to 1.44: orders with 2 or 3 units pass; single-unit orders do not.',
        ],
        query:
          'SELECT *\nFROM orders\nWHERE quantity > (SELECT AVG(quantity) FROM orders);',
        stage: {
          tables: [
            (() => {
              const t = table('orders');
              return {
                ...t,
                keyCols: [qty],
                states: t.rows.map((r) => (Number(r[qty]) > 1.44 ? ('match' as const) : ('dim' as const))),
              };
            })(),
          ],
          note: '3 big orders survive (quantities 2, 2, 3)',
        },
      },
      {
        short: 'IN subquery',
        kind: 'example',
        title: 'IN — “is in this set”',
        body: [
          'A subquery can also return a **set of values**. `IN (…)` keeps rows whose value appears in that set.',
          'Here: customers who have at least one **shipped** order.',
        ],
        query:
          "SELECT *\nFROM customers\nWHERE id IN (\n  SELECT customer_id FROM orders WHERE status = 'shipped'\n);",
        stage: {
          tables: (() => {
            const o = table('orders');
            const shippedCust = [...new Set(where(o, (r) => r[status] === 'shipped').map((i) => Number(o.rows[i][custId])))].sort((a, b) => a - b);
              const t = table('customers');
              return [
                result(['customer_id'], shippedCust.map((c) => [c]), 'inner query: distinct shipped customer ids'),
                {
                  ...t,
                  keyCols: [0],
                  states: t.rows.map((r) => (shippedCust.includes(Number(r[0])) ? ('match' as const) : ('dim' as const))),
                },
              ];
          })(),
          links: [
            { from: [0, 0], to: [1, 0], label: '1 → Alice', fromCol: 0, toCol: 0 },
            { from: [0, 1], to: [1, 2], label: '3 → Chloe', fromCol: 0, toCol: 0 },
            { from: [0, 2], to: [1, 3], label: '4 → Diego', fromCol: 0, toCol: 0 },
          ],
          note: 'Alice, Chloe and Diego have shipped orders',
        },
      },
      {
        short: 'Recap',
        kind: 'recap',
        title: 'Recap',
        body: ['Subqueries run inside-out: the inner query produces a value or set, the outer query consumes it.'],
        blocks: [
          {
            type: 'checklist',
            items: [
              'Scalar subquery → one value, usable in comparisons',
              'IN (subquery) → membership test against a set',
              'Inner query runs first; read SQL inside-out',
              'Correlated subqueries (referencing the outer row) come next',
            ],
          },
        ],
      },
    ],
  },

  // ------------------------------------------------------------------- CTEs
  {
    id: 'ctes',
    title: 'CTEs: Named Subqueries (WITH)',
    summary:
      'WITH gives a subquery a name, turning nested spaghetti into a readable top-to-bottom script.',
    categoryId: 'advanced',
    minutes: 7,
    goals: [
      { text: 'Name a subquery with WITH', step: 2 },
      { text: 'Query the CTE like a table', step: 3 },
      { text: 'Chain multiple CTEs', step: 4 },
    ],
    query:
      'WITH big_orders AS (\n  SELECT * FROM orders WHERE quantity >= 2\n)\nSELECT c.name, o.id AS order_id\nFROM big_orders o\nJOIN customers c ON c.id = o.customer_id;',
    tables: ['orders', 'customers'],
    steps: [
      {
        short: 'Nested pain',
        kind: 'problem',
        title: 'Subqueries nest — readability dies',
        body: [
          'The same logic as a subquery, written nested, buries the main question under parentheses:',
        ],
        blocks: [
          {
            type: 'code',
            lang: 'sql',
            lines: [
              'SELECT c.name, o.id',
              'FROM customers c JOIN (',
              '  SELECT * FROM orders WHERE quantity >= 2',
              ') o ON o.customer_id = c.id;',
            ],
          },
          {
            type: 'callout',
            tone: 'insight',
            text: 'A CTE (common table expression) gives that inner query a name — and the query reads top-down.',
          },
        ],
      },
      {
        short: 'Name it',
        kind: 'how',
        title: 'WITH … AS (…) — define big_orders',
        body: [
          '`WITH big_orders AS (SELECT …)` computes the inner query **once** and binds it to a name that lives for this statement only — no table is created.',
        ],
        query:
          'WITH big_orders AS (\n  SELECT * FROM orders WHERE quantity >= 2\n)\nSELECT * FROM big_orders;',
        stage: {
          tables: [
            table('orders'),
            result(['id', 'customer_id', 'quantity'], [
              [2, 1, 2],
              [6, 4, 2],
              [7, 5, 3],
            ], 'big_orders — a named result set'),
          ],
          note: 'orders with quantity ≥ 2, named for reuse',
        },
      },
      {
        short: 'Use it',
        kind: 'how',
        title: 'The CTE behaves like a table',
        body: [
          'The main query joins `big_orders` to `customers` exactly like a real table — and the whole statement reads in order: *define, then use*.',
        ],
        query:
          'WITH big_orders AS (\n  SELECT * FROM orders WHERE quantity >= 2\n)\nSELECT c.name, o.id AS order_id\nFROM big_orders o\nJOIN customers c ON c.id = o.customer_id;',
        stage: {
          tables: [
            {
              ...result(['id', 'customer_id'], [
                [2, 1],
                [6, 4],
                [7, 5],
              ], 'big_orders'),
              keyCols: [1],
            },
            { ...table('customers', 'c'), keyCols: [0] },
          ],
          links: [
            { from: [0, 0], to: [1, 0], fromCol: 1, toCol: 0 },
            { from: [0, 1], to: [1, 3], fromCol: 1, toCol: 0 },
            { from: [0, 2], to: [1, 4], fromCol: 1, toCol: 0 },
          ],
          note: 'Alice ← order 2, Diego ← order 6, Elena ← order 7',
        },
      },
      {
        short: 'Chaining',
        kind: 'example',
        title: 'Several CTEs, one statement',
        body: [
          'CTEs can reference earlier CTEs — a pipeline of named steps inside a single query.',
        ],
        blocks: [
          {
            type: 'code',
            lang: 'sql',
            lines: [
              'WITH shipped AS (',
              "  SELECT * FROM orders WHERE status = 'shipped'",
              '),',
              'per_customer AS (',
              '  SELECT customer_id, COUNT(*) AS n FROM shipped GROUP BY customer_id',
              ')',
              'SELECT c.name, p.n',
              'FROM per_customer p JOIN customers c ON c.id = p.customer_id;',
            ],
          },
        ],
      },
      {
        short: 'Recap',
        kind: 'recap',
        title: 'Recap',
        body: ['CTEs = named, reusable, readable subqueries — scoped to one statement.'],
        blocks: [
          {
            type: 'checklist',
            items: [
              'WITH name AS (query) SELECT … FROM name',
              'Reads top-down: define first, use after',
              'Multiple CTEs can chain (later ones use earlier ones)',
              'Not persisted — gone when the statement ends',
            ],
          },
        ],
      },
    ],
  },

  // ------------------------------------------------------- WINDOW FUNCTIONS
  {
    id: 'window-functions',
    title: 'Window Functions: Per-Row, Without Grouping',
    summary:
      'ROW_NUMBER, RANK and SUM() OVER compute across related rows while every row stays visible — no collapsing.',
    categoryId: 'advanced',
    minutes: 9,
    goals: [
      { text: 'Number rows with ROW_NUMBER() OVER', step: 2 },
      { text: 'Compare RANK and DENSE_RANK on ties', step: 3 },
      { text: 'Build running totals with SUM() OVER', step: 4 },
    ],
    query:
      'SELECT name, salary,\n       ROW_NUMBER() OVER (ORDER BY salary DESC) AS rn\nFROM employees;',
    tables: ['employees', 'orders'],
    steps: [
      {
        short: 'No collapse',
        kind: 'concept',
        title: 'Aggregates hide rows — windows keep them',
        body: [
          '`GROUP BY` collapses rows into one per group. **Window functions** compute with the whole table (or a partition of it) but return **one value per row** — the rows stay.',
          '`OVER (...)` defines the window: which rows the function looks at, and in which order.',
        ],
        stage: {
          tables: [table('employees')],
          note: '6 rows in → 6 rows out, each with an extra computed value',
        },
      },
      {
        short: 'ROW_NUMBER',
        kind: 'how',
        title: 'Number the rows',
        body: [
          '`ROW_NUMBER() OVER (ORDER BY salary DESC)` sorts the window by salary and numbers the rows 1…6 — Nora gets 1, Omar gets 6.',
        ],
        query:
          'SELECT name, salary,\n       ROW_NUMBER() OVER (ORDER BY salary DESC) AS rn\nFROM employees;',
        stage: {
          tables: [
            (() => {
              const sorted = (() => {
                const t = table('employees');
                const idx = t.rows.map((_, i) => i).sort((a, b) => Number(t.rows[b][salary]) - Number(t.rows[a][salary]));
                const c = clone(t);
                c.rows = idx.map((i) => [...t.rows[i]]);
                c.columns = [...t.columns, 'row_number'];
                c.rows = c.rows.map((r, n) => [...r, n + 1]);
                return c;
              })();
              return { ...sorted, keyCols: [6], caption: 'rn column computed per row' };
            })(),
          ],
        },
      },
      {
        short: 'RANK ties',
        kind: 'example',
        title: 'RANK & DENSE_RANK on ties',
        body: [
          'With equal values, the three functions diverge: **ROW_NUMBER** still numbers 1,2,3; **RANK** gives both tied rows 1 and jumps to 4; **DENSE_RANK** gives both 1 and continues at 2.',
        ],
        query:
          'SELECT name, score,\n       ROW_NUMBER() OVER w AS rn,\n       RANK()        OVER w AS rnk,\n       DENSE_RANK()  OVER w AS drnk\nFROM scores\nWINDOW w AS (ORDER BY score DESC);',
        stage: {
          tables: [
            {
              name: 'scores',
              columns: ['name', 'score', 'rn', 'rank', 'dense_rank'],
              rows: [
                ['Alice', 90, 1, 1, 1],
                ['Bruno', 90, 2, 1, 1],
                ['Chloe', 80, 3, 3, 2],
                ['Diego', 70, 4, 4, 3],
              ],
              result: true,
              caption: 'two rows tie at 90 — watch the three numbering styles',
            },
          ],
        },
      },
      {
        short: 'Running total',
        kind: 'how',
        title: 'SUM() OVER — cumulative sums',
        body: [
          '`SUM(salary) OVER (ORDER BY id)` sums every row **up to the current one** — a running total, one value per row, no GROUP BY.',
        ],
        query:
          'SELECT name, salary,\n       SUM(salary) OVER (ORDER BY id) AS running_total\nFROM employees;',
        stage: {
          tables: [
            (() => {
              const t = table('employees');
              const c = clone(t);
              c.columns = [...t.columns, 'running_total'];
              let acc = 0;
              c.rows = t.rows.map((r) => {
                acc += Number(r[salary]);
                return [...r, acc];
              });
              return { ...c, keyCols: [6], caption: 'each row carries the sum of all rows above it' };
            })(),
          ],
          note: '9000 → 16000 → 23500 → 29500 → 37500 → 42500',
        },
      },
      {
        short: 'PARTITION BY',
        kind: 'example',
        title: 'Windows within windows',
        body: [
          '`PARTITION BY` restarts the window for each group — rank **within each department**, without collapsing the table.',
        ],
        blocks: [
          {
            type: 'code',
            lang: 'sql',
            lines: [
              'SELECT name, department, salary,',
              '       RANK() OVER (',
              '         PARTITION BY department',
              '         ORDER BY salary DESC',
              '       ) AS rank_in_dept',
              'FROM employees;',
            ],
          },
          {
            type: 'callout',
            tone: 'tip',
            text: 'Rule of thumb: GROUP BY → one row per group; window function → keep every row, annotate it.',
          },
        ],
      },
      {
        short: 'Recap',
        kind: 'recap',
        title: 'Recap',
        body: ['Window functions annotate rows instead of collapsing them.'],
        blocks: [
          {
            type: 'checklist',
            items: [
              'fn() OVER (ORDER BY …) computes across ordered rows',
              'ROW_NUMBER: unique 1..n; RANK: ties share, gaps follow; DENSE_RANK: ties share, no gaps',
              'SUM/AVG/COUNT … OVER = running (cumulative) aggregates',
              'PARTITION BY resets the window per group',
            ],
          },
        ],
      },
    ],
  },

  // --------------------------------------------------------------- LAG / LEAD
  {
    id: 'lag-lead',
    title: 'LAG & LEAD: Reading Neighbouring Rows',
    summary:
      'LAG and LEAD copy a value from the previous or next row of the window — deltas and gaps without a self-join.',
    categoryId: 'advanced',
    minutes: 7,
    goals: [
      { text: 'Fetch the previous row with LAG()', step: 2 },
      { text: 'Look ahead with LEAD()', step: 3 },
      { text: 'Use offsets and a default value', step: 4 },
    ],
    query:
      'SELECT customer_id, order_date,\n       LAG(order_date) OVER (\n         PARTITION BY customer_id ORDER BY order_date\n       ) AS previous_order\nFROM orders;',
    tables: ['orders', 'employees'],
    steps: [
      {
        short: 'The problem',
        kind: 'concept',
        title: 'The answer lives in the neighbouring row',
        body: [
          'Question: **when was each customer’s previous order?** The answer is not inside one row — it sits in another row of the same table, the one sorted just before it.',
          'A self-join could reach it, but the condition (“same customer, earlier date, closest one”) is painful. Window functions do it in one line: `LAG` reads the row **above**, `LEAD` reads the row **below**.',
        ],
        stage: {
          tables: [table('orders')],
          note: 'goal: every order annotated with the same customer’s previous order date',
        },
      },
      {
        short: 'LAG',
        kind: 'how',
        title: 'LAG() — one row up',
        body: [
          '`OVER (PARTITION BY customer_id ORDER BY order_date)` sorts each customer’s orders by date. `LAG(order_date)` then returns the value from the row **one step above** the current one.',
          'Alice’s first order has nothing above it inside her partition → **NULL**. Each colour marks one partition.',
        ],
        query:
          'SELECT customer_id, order_date,\n       LAG(order_date) OVER (\n         PARTITION BY customer_id ORDER BY order_date\n       ) AS previous_order\nFROM orders;',
        stage: {
          tables: [
            (() => {
              const t = table('orders');
              const c = clone(t);
              const idx = t.rows
                .map((_, i) => i)
                .sort(
                  (a, b) =>
                    Number(t.rows[a][custId]) - Number(t.rows[b][custId]) ||
                    String(t.rows[a][orderDate]).localeCompare(String(t.rows[b][orderDate])),
                );
              c.columns = [...t.columns, 'previous_order'];
              c.rows = idx.map((i) => [...t.rows[i], null]);
              const groups: number[] = [];
              let g = 0;
              c.rows.forEach((r, n) => {
                if (n > 0 && r[custId] !== c.rows[n - 1][custId]) g += 1;
                groups.push(g);
                if (n > 0 && r[custId] === c.rows[n - 1][custId]) {
                  r[c.columns.length - 1] = c.rows[n - 1][orderDate];
                }
              });
              c.groups = groups;
              return { ...c, keyCols: [orderDate], caption: 'previous_order = the date one row up, same customer' };
            })(),
          ],
          note: 'the first order of every partition stays NULL — there is nothing above it',
        },
      },
      {
        short: 'LEAD',
        kind: 'how',
        title: 'LEAD() — one row down',
        body: [
          '`LEAD` is the mirror image: it returns the value from the row **one step below**. Same window, opposite direction — now every order knows the customer’s **next** order date.',
        ],
        query:
          'SELECT customer_id, order_date,\n       LEAD(order_date) OVER (\n         PARTITION BY customer_id ORDER BY order_date\n       ) AS next_order\nFROM orders;',
        stage: {
          tables: [
            (() => {
              const t = table('orders');
              const c = clone(t);
              const idx = t.rows
                .map((_, i) => i)
                .sort(
                  (a, b) =>
                    Number(t.rows[a][custId]) - Number(t.rows[b][custId]) ||
                    String(t.rows[a][orderDate]).localeCompare(String(t.rows[b][orderDate])),
                );
              c.columns = [...t.columns, 'next_order'];
              c.rows = idx.map((i) => [...t.rows[i], null]);
              const groups: number[] = [];
              let g = 0;
              c.rows.forEach((r, n) => {
                if (n > 0 && r[custId] !== c.rows[n - 1][custId]) g += 1;
                groups.push(g);
                if (n + 1 < c.rows.length && r[custId] === c.rows[n + 1][custId]) {
                  r[c.columns.length - 1] = c.rows[n + 1][orderDate];
                }
              });
              c.groups = groups;
              return { ...c, keyCols: [orderDate], caption: 'next_order = the date one row down, same customer' };
            })(),
          ],
          note: 'the last order of every partition stays NULL — there is nothing below it',
        },
      },
      {
        short: 'Offsets & default',
        kind: 'example',
        title: 'LAG(expr, offset, default)',
        body: [
          'Both functions take two optional arguments: an **offset** (how many rows to jump — default 1) and a **default** for when no such row exists (default NULL).',
          'Here the first employee has no previous salary, so `LAG(salary, 1, 0)` gives her **0** instead of NULL:',
        ],
        blocks: [
          {
            type: 'callout',
            tone: 'tip',
            text: 'Classic recipe: subtract two dates to get the gap between events — “days since the previous order”. (SQLite: julianday, MySQL: DATEDIFF, PostgreSQL: date minus date.)',
          },
        ],
        query:
          'SELECT name, salary,\n       LAG(salary, 1, 0) OVER (ORDER BY id) AS prev_salary\nFROM employees;',
        stage: {
          tables: [
            result(
              ['name', 'salary', 'prev_salary'],
              [
                ['Nora', 9000, 0],
                ['Sam', 7000, 9000],
                ['Priya', 7500, 7000],
                ['Leo', 6000, 7500],
                ['Mina', 8000, 6000],
                ['Omar', 5000, 8000],
              ],
              'LAG(salary, 1, 0) — Nora gets the default 0, not NULL',
            ),
          ],
        },
      },
      {
        short: 'Recap',
        kind: 'recap',
        title: 'Recap',
        body: ['LAG and LEAD reach across rows inside the window — no self-join needed.'],
        blocks: [
          {
            type: 'checklist',
            items: [
              'LAG(expr) = value of the row above; LEAD(expr) = value of the row below',
              'The window’s ORDER BY decides who is “above” and “below”',
              'PARTITION BY keeps the comparison inside each group',
              'LAG(expr, offset, default) / LEAD(...) — jump further, or substitute a default for NULL',
            ],
          },
        ],
      },
    ],
  },

  // ----------------------------------------------------------- GROUPING SETS
  {
    id: 'grouping-sets',
    title: 'GROUPING SETS: Many Totals in One Pass',
    summary:
      'GROUPING SETS (plus the ROLLUP and CUBE shorthands) computes several GROUP BY levels — details, subtotals, grand total — in a single query.',
    categoryId: 'advanced',
    minutes: 8,
    goals: [
      { text: 'Combine grouping levels with UNION ALL', step: 2 },
      { text: 'Write GROUP BY GROUPING SETS (…)', step: 3 },
      { text: 'Use ROLLUP, CUBE and GROUPING()', step: 5 },
    ],
    query:
      'SELECT customer_id, SUM(quantity) AS total_qty\nFROM orders\nGROUP BY customer_id\nUNION ALL\nSELECT NULL, SUM(quantity)\nFROM orders;',
    tables: ['orders'],
    steps: [
      {
        short: 'Two levels',
        kind: 'problem',
        title: 'One report, two levels of total',
        body: [
          'A sales report usually needs **two levels**: the total per customer, and the grand total across everyone. A plain `GROUP BY` gives you only one level per query.',
          'The hand-rolled answer: run the aggregation **twice** and stack the results with `UNION ALL`.',
        ],
        stage: {
          tables: [
            (() => {
              const t = table('orders');
              const seen: number[] = [];
              const groups = t.rows.map((r) => {
                const c = Number(r[custId]);
                if (!seen.includes(c)) seen.push(c);
                return seen.indexOf(c);
              });
              return { ...t, keyCols: [custId], groups, caption: 'each colour = one customer' };
            })(),
          ],
          note: 'goal: per-customer totals AND one grand-total row',
        },
      },
      {
        short: 'UNION ALL way',
        kind: 'how',
        title: 'Two queries, stacked',
        body: [
          'The first query groups by customer; the second has **no GROUP BY**, so it aggregates the whole table into one row. `UNION ALL` stacks them — the grand-total row gets **NULL** as its customer_id.',
          'This is exactly the shape `GROUPING SETS` produces — but written by hand, aggregating the table twice.',
        ],
        query:
          'SELECT customer_id, SUM(quantity) AS total_qty\nFROM orders\nGROUP BY customer_id\nUNION ALL\nSELECT NULL, SUM(quantity)\nFROM orders;',
        stage: {
          tables: [
            result(
              ['customer_id', 'total_qty'],
              [
                [1, 4],
                [2, 2],
                [3, 1],
                [4, 2],
                [5, 3],
                [99, 1],
                [null, 13],
              ],
              'per-customer totals + the grand total (13)',
            ),
          ],
        },
      },
      {
        short: 'GROUPING SETS',
        kind: 'example',
        title: 'All levels in one clause',
        body: [
          '`GROUP BY GROUPING SETS (…)` takes a list of **grouping levels**. Each item is a column list; `()` — the empty set — groups nothing, producing a single row over the whole table.',
        ],
        blocks: [
          {
            type: 'code',
            lang: 'sql',
            lines: [
              'SELECT customer_id, SUM(quantity) AS total_qty',
              'FROM orders',
              'GROUP BY GROUPING SETS (',
              '  (customer_id),  -- level 1: one row per customer',
              '  ()              -- level 2: the empty set → grand total',
              ');',
            ],
          },
          {
            type: 'callout',
            tone: 'warning',
            text: 'The playground runs SQLite, which does not support GROUPING SETS — run the UNION ALL version there and get the identical result. PostgreSQL and Oracle support GROUPING SETS natively.',
          },
        ],
        stage: {
          tables: [
            result(
              ['customer_id', 'total_qty'],
              [
                [1, 4],
                [2, 2],
                [3, 1],
                [4, 2],
                [5, 3],
                [99, 1],
                [null, 13],
              ],
              'same result as the UNION ALL — but one clause, one pass',
            ),
          ],
        },
      },
      {
        short: 'ROLLUP & CUBE',
        kind: 'example',
        title: 'The two shorthands',
        body: [
          'Two shorthands cover the common patterns: **ROLLUP** for hierarchical subtotals, **CUBE** for every combination of the columns.',
        ],
        blocks: [
          {
            type: 'code',
            lang: 'sql',
            lines: [
              '-- ROLLUP: detail rows, subtotals per customer, grand total',
              'GROUP BY ROLLUP (customer_id, status)',
              '-- = GROUPING SETS ((customer_id, status), (customer_id), ())',
              '',
              '-- CUBE: every combination of the two columns',
              'GROUP BY CUBE (customer_id, status)',
              '-- = GROUPING SETS ((customer_id, status), (customer_id), (status), ())',
            ],
          },
          {
            type: 'callout',
            tone: 'tip',
            text: 'MySQL 8 and SQL Server support ROLLUP and CUBE but not GROUPING SETS; PostgreSQL and Oracle support all three.',
          },
        ],
      },
      {
        short: 'GROUPING()',
        kind: 'example',
        title: 'Telling subtotals from data NULLs',
        body: [
          'In a subtotal row the grouped columns are **NULL** — indistinguishable from a real NULL stored in the data. `GROUPING(col)` returns **1** for rows where that column was aggregated away, 0 otherwise.',
        ],
        blocks: [
          {
            type: 'code',
            lang: 'sql',
            lines: [
              "SELECT CASE WHEN GROUPING(department) = 1 THEN 'ALL'",
              '            ELSE department END AS department,',
              '       SUM(salary) AS total_salary',
              'FROM employees',
              'GROUP BY GROUPING SETS ((department), ());',
            ],
          },
        ],
      },
      {
        short: 'Recap',
        kind: 'recap',
        title: 'Recap',
        body: ['GROUPING SETS = several GROUP BY levels in one result set.'],
        blocks: [
          {
            type: 'checklist',
            items: [
              'GROUPING SETS ((a), (b), ()) → one query, several grouping levels',
              '() = grand total; ROLLUP = hierarchical subtotals; CUBE = all combinations',
              'GROUPING(col) = 1 marks a subtotal row (vs. a NULL that is really in the data)',
              'SQLite: not supported — emulate with UNION ALL; PostgreSQL/Oracle: native',
            ],
          },
        ],
      },
    ],
  },

  // -------------------------------------------------------- SET OPERATIONS
  {
    id: 'set-operations',
    title: 'UNION, INTERSECT & EXCEPT',
    summary:
      'Combine the results of two SELECTs: UNION merges, INTERSECT keeps the common rows, EXCEPT subtracts.',
    categoryId: 'advanced',
    minutes: 7,
    goals: [
      { text: 'Merge two result sets with UNION', step: 2 },
      { text: 'Find common rows with INTERSECT', step: 3 },
      { text: 'Subtract sets with EXCEPT', step: 4 },
    ],
    query:
      "SELECT name FROM customers WHERE country = 'Germany'\nUNION\nSELECT name FROM customers WHERE country = 'France';",
    tables: ['customers', 'orders'],
    steps: [
      {
        short: 'Two sets',
        kind: 'concept',
        title: 'Queries as sets',
        body: [
          'Every SELECT returns a **set of rows**. SQL can operate on those sets directly — like union, intersection and difference in math class.',
        ],
        stage: {
          tables: [
            result(['name'], [['Alice'], ['Chloe']], 'Germany'),
            result(['name'], [['Bruno'], ['Farid']], 'France'),
          ],
          note: 'two queries, two result sets — now combine them',
        },
      },
      {
        short: 'UNION',
        kind: 'how',
        title: 'UNION — merge, deduplicate',
        body: [
          '`UNION` stacks the two results and **removes duplicates**. (`UNION ALL` keeps every row — faster when duplicates are impossible or wanted.)',
        ],
        query:
          "SELECT name FROM customers WHERE country = 'Germany'\nUNION\nSELECT name FROM customers WHERE country = 'France';",
        stage: {
          tables: [
            result(['name'], [['Alice'], ['Chloe'], ['Bruno'], ['Farid']], '2 + 2 rows → 4 (no overlap here)'),
          ],
        },
      },
      {
        short: 'INTERSECT',
        kind: 'example',
        title: 'INTERSECT — only the common rows',
        body: [
          'Which customer ids appear in **both** “ordered ≥ 2 units” and “have a shipped order”? INTERSECT keeps exactly those.',
        ],
        query:
          "SELECT customer_id FROM orders WHERE quantity >= 2\nINTERSECT\nSELECT customer_id FROM orders WHERE status = 'shipped';",
        stage: {
          tables: [
            result(['customer_id'], [[1], [4], [5]], 'quantity ≥ 2'),
            result(['customer_id'], [[1], [3], [4]], 'shipped orders'),
            result(['customer_id'], [[1], [4]], 'in both — the intersection'),
          ],
        },
      },
      {
        short: 'EXCEPT',
        kind: 'example',
        title: 'EXCEPT — left minus right',
        body: [
          '`EXCEPT` returns rows from the first query that do **not** appear in the second: “ordered ≥ 2 units but never shipped” → customer 5.',
        ],
        query:
          "SELECT customer_id FROM orders WHERE quantity >= 2\nEXCEPT\nSELECT customer_id FROM orders WHERE status = 'shipped';",
        stage: {
          tables: [
            result(['customer_id'], [[1], [4], [5]], 'quantity ≥ 2'),
            result(['customer_id'], [[1], [3], [4]], 'shipped'),
            result(['customer_id'], [[5]], 'EXCEPT — only customer 5'),
          ],
        },
      },
      {
        short: 'Rules',
        kind: 'tradeoff',
        title: 'The fine print',
        body: [
          'Both sides must have the **same number of columns** with compatible types. Column **names** come from the first query. Order of operations: UNION/EXCEPT/INTERSECT evaluate left to right (INTERSECT binds tighter in standard SQL).',
        ],
        blocks: [
          {
            type: 'checklist',
            items: [
              'Same column count + compatible types on both sides',
              'UNION deduplicates; UNION ALL keeps everything (faster)',
              'INTERSECT = common rows; EXCEPT = first minus second',
              'Result column names come from the first SELECT',
            ],
          },
        ],
      },
      {
        short: 'Recap',
        kind: 'recap',
        title: 'Recap',
        body: ['Set operations turn queries into algebra: merge, intersect, subtract.'],
      },
    ],
  },

  // -------------------------------------------------------------- CASE WHEN
  {
    id: 'case-when',
    title: 'CASE WHEN: If / Then / Else in SQL',
    summary:
      'CASE evaluates conditions per row and returns a value — SQL’s if-statement, usable in columns and aggregates alike.',
    categoryId: 'advanced',
    minutes: 7,
    goals: [
      { text: 'Classify rows with CASE WHEN', step: 2 },
      { text: 'Build a computed column', step: 3 },
      { text: 'Use CASE inside aggregates', step: 5 },
    ],
    query:
      "SELECT id, quantity,\n       CASE WHEN quantity >= 2 THEN 'bulk' ELSE 'single' END AS size\nFROM orders;",
    tables: ['orders'],
    steps: [
      {
        short: 'Classify',
        kind: 'concept',
        title: 'Row-by-row decisions',
        body: [
          'SQL has no if-statement inside a query — but `CASE WHEN` fills the gap: for each row, the **first** condition that is true wins, and its value is returned.',
        ],
        stage: {
          tables: [table('orders')],
          note: 'label each order by size: bulk (≥ 2 units) or single',
        },
      },
      {
        short: 'Test conditions',
        kind: 'how',
        title: 'First match wins',
        body: [
          "The expression `CASE WHEN quantity >= 2 THEN 'bulk' ELSE 'single' END` — quantities 2 and 3 become **bulk**, the rest **single**.",
        ],
        query:
          "SELECT id, quantity,\n       CASE WHEN quantity >= 2 THEN 'bulk' ELSE 'single' END AS size\nFROM orders;",
        stage: {
          tables: [
            (() => {
              const t = table('orders');
              return {
                ...t,
                keyCols: [qty],
                states: t.rows.map((r) => (Number(r[qty]) >= 2 ? ('match' as const) : ('normal' as const))),
                caption: 'bulk rows light up',
              };
            })(),
          ],
        },
      },
      {
        short: 'New column',
        kind: 'how',
        title: 'CASE produces a column',
        body: [
          'The END keyword closes the expression; `AS size` names the computed column. Every row gets its label — the table grows a column, not rows.',
        ],
        query:
          "SELECT id, quantity,\n       CASE WHEN quantity >= 2 THEN 'bulk' ELSE 'single' END AS size\nFROM orders;",
        stage: {
          tables: [
            (() => {
              const t = table('orders');
              const c = clone(t);
              c.columns = [...t.columns, 'size'];
              c.rows = t.rows.map((r) => [...r, Number(r[qty]) >= 2 ? 'bulk' : 'single']);
              return { ...c, keyCols: [6] };
            })(),
          ],
        },
      },
      {
        short: 'Branches',
        kind: 'example',
        title: 'Multiple WHEN branches',
        body: [
          'Any number of WHEN branches, checked top to bottom; the optional ELSE is the fallback. Here every order gets a lifecycle label.',
        ],
        query:
          "SELECT id,\n       CASE WHEN status = 'shipped'   THEN 'done'\n            WHEN status = 'pending'   THEN 'waiting'\n            WHEN status = 'cancelled' THEN 'lost'\n            ELSE 'unknown' END AS lifecycle\nFROM orders;",
        stage: {
          tables: [
            (() => {
              const t = table('orders');
              const c = clone(t);
              c.columns = [...t.columns, 'lifecycle'];
              c.rows = t.rows.map((r) => {
                const s = String(r[status]);
                return [...r, s === 'shipped' ? 'done' : s === 'pending' ? 'waiting' : s === 'cancelled' ? 'lost' : 'unknown'];
              });
              return c;
            })(),
          ],
          note: 'shipped→done, pending→waiting, cancelled→lost',
        },
      },
      {
        short: 'CASE in aggregates',
        kind: 'example',
        title: 'Conditional counting',
        body: [
          'CASE shines inside aggregates: count **only** the shipped orders by returning 1 for them and NULL otherwise (aggregates skip NULL).',
        ],
        query:
          "SELECT COUNT(*) AS all_orders,\n       COUNT(CASE WHEN status = 'shipped' THEN 1 END) AS shipped,\n       SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS lost\nFROM orders;",
        stage: {
          tables: [
            result(['all_orders', 'shipped', 'lost'], [[9, 5, 1]], 'three answers from one pass'),
          ],
        },
      },
      {
        short: 'Recap',
        kind: 'recap',
        title: 'Recap',
        body: ['CASE WHEN … THEN … ELSE … END is SQL’s expression-level if — in columns, orders, and aggregates.'],
        blocks: [
          {
            type: 'checklist',
            items: [
              'First true WHEN wins; ELSE is the fallback',
              'Produces a value per row → a computed column',
              'Inside COUNT/SUM: return 1/NULL (or 0) to count conditionally',
            ],
          },
        ],
      },
    ],
  },

  // ------------------------------------------------------------ TRANSACTIONS
  {
    id: 'transactions',
    title: 'Transactions: BEGIN, COMMIT, ROLLBACK',
    summary:
      'A transaction groups statements into one all-or-nothing unit — the foundation of ACID and of not losing data.',
    categoryId: 'advanced',
    minutes: 8,
    goals: [
      { text: 'Group changes between BEGIN and COMMIT', step: 2 },
      { text: 'Undo with ROLLBACK', step: 3 },
      { text: 'Memorise the ACID properties', step: 5 },
    ],
    query:
      "BEGIN;\nUPDATE accounts SET balance = balance - 100 WHERE name = 'Alice';\nCOMMIT;",
    tables: ['accounts', 'orders'],
    steps: [
      {
        short: 'All or nothing',
        kind: 'concept',
        title: 'Changes come in units',
        body: [
          'Real operations span several statements: move money = subtract from one account, add to another. If the second statement fails, the first must not linger.',
          'A **transaction** makes a group of statements atomic: either all of it applies, or none of it does.',
        ],
        stage: {
          tables: [table('accounts')],
          note: 'the classic transfer: Alice −100, Bruno +100',
        },
      },
      {
        short: 'BEGIN + change',
        kind: 'how',
        title: 'Inside a transaction',
        body: [
          '`BEGIN` opens the transaction. The UPDATE applies — but it is **uncommitted**: other connections should not trust it yet, and you can still take it back.',
        ],
        query:
          "BEGIN;\nUPDATE accounts SET balance = balance - 100 WHERE name = 'Alice';",
        stage: {
          tables: [
            (() => {
              const t = table('accounts');
              t.rows[0][col('accounts', 'balance')] = 400;
              return { ...t, states: t.rows.map((_, i) => (i === 0 ? ('changed' as const) : ('normal' as const))), caption: 'Alice: 500 → 400 — uncommitted' };
            })(),
          ],
          note: 'BEGIN … UPDATE — not yet permanent',
        },
      },
      {
        short: 'ROLLBACK',
        kind: 'how',
        title: 'Undo everything',
        body: [
          '`ROLLBACK` rewinds the transaction: Alice is back to 500, as if the UPDATE never happened. Perfect for “wait, that was wrong”.',
        ],
        query: 'ROLLBACK;',
        stage: {
          tables: [
            (() => {
              const t = table('accounts');
              return { ...t, caption: 'Alice: 400 → 500 — restored by ROLLBACK' };
            })(),
          ],
          note: 'the database looks exactly like it did before the UPDATE',
        },
      },
      {
        short: 'COMMIT',
        kind: 'how',
        title: 'Make it permanent',
        body: [
          '`COMMIT` (equivalently `END`) writes the transaction permanently. A real transfer wraps **both** updates between BEGIN and COMMIT — one succeeds or both are rolled back.',
        ],
        query:
          "BEGIN;\nUPDATE accounts SET balance = balance - 100 WHERE name = 'Alice';\nUPDATE accounts SET balance = balance + 100 WHERE name = 'Bruno';\nCOMMIT;",
        stage: {
          tables: [
            (() => {
              const t = table('accounts');
              t.rows[0][col('accounts', 'balance')] = 400;
              t.rows[1][col('accounts', 'balance')] = 400;
              return { ...t, states: t.rows.map(() => 'changed' as const), caption: 'committed — both changes are now permanent' };
            })(),
          ],
          note: '500+300 in, 400+400 out — money conserved',
        },
      },
      {
        short: 'ACID',
        kind: 'concept',
        title: 'The ACID properties',
        body: [
          'Transactions guarantee four properties — the reason databases, not spreadsheets, hold your money:',
        ],
        blocks: [
          {
            type: 'checklist',
            items: [
              'Atomicity — all statements apply, or none',
              'Consistency — the database moves between valid states',
              'Isolation — concurrent transactions do not step on each other',
              'Durability — once COMMITted, a crash will not lose it',
            ],
          },
        ],
      },
      {
        short: 'Recap',
        kind: 'recap',
        title: 'Recap',
        body: ['BEGIN opens, COMMIT seals, ROLLBACK erases — and ACID is the promise underneath.'],
        blocks: [
          {
            type: 'checklist',
            items: [
              'BEGIN; …statements…; COMMIT | ROLLBACK',
              'Uncommitted changes can still be undone',
              'Multi-statement operations belong in one transaction',
              'ACID = Atomicity, Consistency, Isolation, Durability',
            ],
          },
        ],
      },
    ],
  },
];