import type { Cell, Lesson, StageLink } from './types';
import { col, result, table, where } from './seed';

const custId = col('orders', 'customer_id');
const prodId = col('orders', 'product_id');
const mgrId = col('employees', 'manager_id');

export const joinsLessons: Lesson[] = [
  // ------------------------------------------------------------ INNER JOIN
  {
    id: 'inner-join',
    title: 'INNER JOIN: Matching Rows',
    summary:
      'JOIN glues rows from two tables together by matching a key — only rows that find a partner survive.',
    categoryId: 'joins',
    minutes: 8,
    goals: [
      { text: 'Understand why data is split across tables', step: 1 },
      { text: 'Match rows with an ON condition', step: 2 },
      { text: 'See that unmatched rows are dropped', step: 3 },
      { text: 'Chain joins across three tables', step: 4 },
    ],
    query:
      'SELECT c.name, o.id AS order_id\nFROM customers c\nINNER JOIN orders o\n  ON o.customer_id = c.id;',
    tables: ['customers', 'orders', 'products'],
    steps: [
      {
        short: 'Two tables',
        kind: 'concept',
        title: 'Data lives in separate tables',
        body: [
          'Customers and orders are stored apart — each order only carries a `customer_id`, not the customer’s name.',
          'To see *who ordered what*, the two tables must be **joined** on that shared key: `orders.customer_id = customers.id`.',
        ],
        stage: {
          tables: [
            { ...table('customers'), keyCols: [col('customers', 'id')], caption: 'the id each order points at' },
            { ...table('orders'), keyCols: [custId], caption: 'this column points back' },
          ],
        },
      },
      {
        short: 'Match on key',
        kind: 'how',
        title: 'ON draws the matches',
        body: [
          '`INNER JOIN … ON o.customer_id = c.id` walks the orders table and, for each row, looks for the customer with that id.',
          'Every line is one match. Order #9 points at customer **99**, who does not exist — it finds no partner.',
        ],
        query:
          'SELECT c.name, o.id AS order_id\nFROM customers c\nINNER JOIN orders o\n  ON o.customer_id = c.id;',
        stage: {
          tables: [
            { ...table('orders', 'o'), keyCols: [custId] },
            { ...table('customers', 'c'), keyCols: [col('customers', 'id')] },
          ],
          links: (() => {
            const o = table('orders');
            const links: StageLink[] = [];
            o.rows.forEach((r, i) => {
              const cid = Number(r[custId]);
              if (cid >= 1 && cid <= 7) links.push({ from: [0, i], to: [1, cid - 1], fromCol: 1, toCol: 0 });
            });
            return links;
          })(),
          note: '8 matches found — order #9 (customer 99) has no partner',
        },
      },
      {
        short: 'Keep matches',
        kind: 'how',
        title: 'INNER keeps only matched pairs',
        body: [
          'The result holds one row per **matched pair**: customer name beside their order id.',
          'Order #9 is dropped — INNER JOIN is strict: no partner, no row.',
        ],
        query:
          'SELECT c.name, o.id AS order_id\nFROM customers c\nINNER JOIN orders o\n  ON o.customer_id = c.id;',
        stage: {
          tables: [
            result(['name', 'order_id'], [
              ['Alice', 1],
              ['Alice', 2],
              ['Bruno', 3],
              ['Chloe', 4],
              ['Bruno', 5],
              ['Diego', 6],
              ['Elena', 7],
              ['Alice', 8],
            ], '8 matched pairs — orphan order #9 excluded'),
          ],
        },
      },
      {
        short: 'Three tables',
        kind: 'example',
        title: 'Chaining joins',
        body: [
          'Joins chain: orders also point at `product_id`, so a second JOIN brings in product names.',
          'Each JOIN adds one match condition — the result now reads *who ordered which product*.',
        ],
        query:
          'SELECT c.name, p.name AS product\nFROM customers c\nJOIN orders o ON o.customer_id = c.id\nJOIN products p ON p.id = o.product_id;',
        stage: {
          tables: [
            { ...table('orders', 'o'), keyCols: [custId, prodId] },
            { ...table('customers', 'c'), keyCols: [col('customers', 'id')] },
            { ...table('products', 'p'), keyCols: [col('products', 'id')] },
          ],
          links: (() => {
            const o = table('orders');
            const links: StageLink[] = [];
            o.rows.forEach((r, i) => {
              const cid = Number(r[custId]);
              const pid = Number(r[prodId]);
              if (cid >= 1 && cid <= 7) links.push({ from: [0, i], to: [1, cid - 1], fromCol: 1, toCol: 0 });
              if (pid >= 1 && pid <= 6) links.push({ from: [0, i], to: [2, pid - 1], fromCol: 2, toCol: 0 });
            });
            return links;
          })(),
          note: 'each order matches one customer AND one product',
        },
      },
      {
        short: 'Recap',
        kind: 'recap',
        title: 'Recap',
        body: ['INNER JOIN = inner product of two tables on a condition: only matched pairs survive.'],
        blocks: [
          {
            type: 'checklist',
            items: [
              'JOIN … ON condition pairs rows across tables',
              'INNER keeps only rows with a match on both sides',
              'Joins chain: one JOIN per extra table',
              'Aliases (c, o) keep multi-table queries readable',
            ],
          },
        ],
      },
    ],
  },

  // ------------------------------------------------------- LEFT / RIGHT JOIN
  {
    id: 'left-right-join',
    title: 'LEFT & RIGHT JOIN: Keeping the Unmatched',
    summary:
      'OUTER joins keep every row from one side, filling missing partners with NULL — LEFT keeps the left table, RIGHT keeps the right.',
    categoryId: 'joins',
    minutes: 8,
    goals: [
      { text: 'Keep customers who never ordered (LEFT)', step: 2 },
      { text: 'Keep orders with no customer (RIGHT)', step: 3 },
      { text: 'Choose between INNER, LEFT and RIGHT', step: 4 },
    ],
    query:
      'SELECT c.name, o.id AS order_id\nFROM customers c\nLEFT JOIN orders o\n  ON o.customer_id = c.id;',
    tables: ['customers', 'orders'],
    steps: [
      {
        short: 'The gap',
        kind: 'concept',
        title: 'Some rows have no partner',
        body: [
          'Gita joined but never ordered — an INNER JOIN would erase her from the result.',
          'And order #9 points at a customer that does not exist. OUTER joins are the tool for “keep everything anyway”.',
        ],
        stage: {
          tables: [
            (() => {
              const t = table('customers');
              return { ...t, states: t.rows.map((_, i) => (i === 6 ? ('match' as const) : ('normal' as const))), caption: 'Gita: no orders yet' };
            })(),
            (() => {
              const t = table('orders');
              return { ...t, states: t.rows.map((_, i) => (i === 8 ? ('match' as const) : ('normal' as const))), caption: 'order #9: customer 99 missing' };
            })(),
          ],
        },
      },
      {
        short: 'LEFT JOIN',
        kind: 'how',
        title: 'Keep every customer',
        body: [
          '`LEFT JOIN` returns **all rows of the left table** (customers), matched with their orders when they exist.',
          'Gita gets a row too — with `NULL` in the order columns, meaning “no order”.',
        ],
        query:
          'SELECT c.name, o.id AS order_id\nFROM customers c\nLEFT JOIN orders o\n  ON o.customer_id = c.id;',
        stage: {
          tables: [
            (() => {
              const rows: Cell[][] = [];
              const c = table('customers');
              const o = table('orders');
              c.rows.forEach((cr, ci) => {
                const matches = where(o, (r) => Number(r[custId]) === ci + 1);
                if (matches.length === 0) rows.push([cr[1], null]);
                else matches.forEach((oi) => rows.push([cr[1], o.rows[oi][0]]));
              });
              return result(['name', 'order_id'], rows, '7 customers → 9 rows (Gita gets NULL)');
            })(),
          ],
          note: 'Gita | NULL — kept, with missing values filled',
        },
      },
      {
        short: 'RIGHT JOIN',
        kind: 'how',
        title: 'Keep every order',
        body: [
          '`RIGHT JOIN` is the mirror: **all rows of the right table** (orders) survive.',
          'Order #9 stays — with `NULL` for the customer name. (Most code rewrites it as a LEFT JOIN with the tables swapped; SQLite supports RIGHT JOIN natively.)',
        ],
        query:
          'SELECT c.name, o.id AS order_id\nFROM customers c\nRIGHT JOIN orders o\n  ON o.customer_id = c.id;',
        stage: {
          tables: [
            result(['name', 'order_id'], [
              ['Alice', 1],
              ['Alice', 2],
              ['Bruno', 3],
              ['Chloe', 4],
              ['Bruno', 5],
              ['Diego', 6],
              ['Elena', 7],
              ['Alice', 8],
              [null, 9],
            ], '9 orders kept — order #9 gets a NULL name'),
          ],
        },
      },
      {
        short: 'Choosing',
        kind: 'tradeoff',
        title: 'Which join?',
        body: [
          'Ask what must **never disappear** from the result — that table goes on the LEFT (or RIGHT) side.',
        ],
        blocks: [
          {
            type: 'compare',
            left: { title: 'INNER', lines: ['only matched pairs', '“customers who ordered”'] },
            right: { title: 'LEFT', lines: ['all left rows + matches', '“all customers, orders if any”'] },
          },
        ],
        query:
          '-- customers who never ordered:\nSELECT c.name\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\nWHERE o.id IS NULL;',
        stage: {
          tables: [
            (() => {
              const t = table('customers');
              const noOrders = where(t, (r) => !table('orders').rows.some((o) => Number(o[custId]) === Number(r[0])));
              return { ...t, states: t.rows.map((_, i) => (noOrders.includes(i) ? ('match' as const) : ('dim' as const))), caption: 'WHERE o.id IS NULL finds the never-ordered' };
            })(),
          ],
          note: 'only Gita',
        },
      },
      {
        short: 'Recap',
        kind: 'recap',
        title: 'Recap',
        body: ['OUTER joins keep the unmatched side alive with NULLs — INNER forgets it.'],
        blocks: [
          {
            type: 'checklist',
            items: [
              'LEFT JOIN keeps every left-table row; missing partners become NULL',
              'RIGHT JOIN mirrors it for the right table',
              '“Rows with no match” = LEFT JOIN … WHERE right.key IS NULL',
            ],
          },
        ],
      },
    ],
  },

  // --------------------------------------------- FULL OUTER & CROSS JOIN
  {
    id: 'full-cross-join',
    title: 'FULL OUTER & CROSS JOIN',
    summary:
      'FULL OUTER keeps unmatched rows from both sides; CROSS JOIN pairs every row with every row — on purpose.',
    categoryId: 'joins',
    minutes: 7,
    goals: [
      { text: 'Combine LEFT and RIGHT into FULL OUTER', step: 2 },
      { text: 'Know the SQLite workaround for FULL OUTER', step: 3 },
      { text: 'Understand the Cartesian product of CROSS JOIN', step: 4 },
    ],
    query:
      'SELECT c.name, o.id AS order_id\nFROM customers c\nFULL OUTER JOIN orders o\n  ON o.customer_id = c.id;',
    tables: ['customers', 'orders'],
    steps: [
      {
        short: 'Both sides',
        kind: 'concept',
        title: 'Keep everything from both tables',
        body: [
          '`FULL OUTER JOIN` is LEFT ∪ RIGHT: every matched pair, plus every unmatched customer, plus every unmatched order.',
        ],
        stage: {
          tables: [
            table('customers', 'c'),
            table('orders', 'o'),
          ],
          note: 'what survives when neither side is favored?',
        },
      },
      {
        short: 'The union',
        kind: 'how',
        title: 'Matches + both orphan sides',
        body: [
          '8 matched pairs, plus **Gita** (customer, no orders → NULL), plus **order #9** (order, no customer → NULL). 10 rows total.',
        ],
        query:
          'SELECT c.name, o.id AS order_id\nFROM customers c\nFULL OUTER JOIN orders o\n  ON o.customer_id = c.id;',
        stage: {
          tables: [
            result(['name', 'order_id'], [
              ['Alice', 1],
              ['Alice', 2],
              ['Bruno', 3],
              ['Chloe', 4],
              ['Bruno', 5],
              ['Diego', 6],
              ['Elena', 7],
              ['Alice', 8],
              ['Gita', null],
              [null, 9],
            ], '10 rows — everything from both tables'),
          ],
        },
      },
      {
        short: 'SQLite note',
        kind: 'problem',
        title: 'SQLite has no FULL OUTER',
        body: [
          'SQLite does not implement `FULL OUTER JOIN` directly — the standard emulation unions a LEFT and a RIGHT join.',
          '(Postgres supports FULL OUTER natively; MySQL does not — the UNION emulation works everywhere.)',
        ],
        blocks: [
          {
            type: 'code',
            lang: 'sql',
            lines: [
              'SELECT c.name, o.id FROM customers c',
              'LEFT  JOIN orders o ON o.customer_id = c.id',
              'UNION',
              'SELECT c.name, o.id FROM customers c',
              'RIGHT JOIN orders o ON o.customer_id = c.id;',
            ],
          },
        ],
      },
      {
        short: 'CROSS JOIN',
        kind: 'how',
        title: 'Every row × every row',
        body: [
          '`CROSS JOIN` has no condition: it pairs **each row of the first table with each row of the second** — a Cartesian product. 2 colors × 2 sizes = 4 combinations.',
          'Useful for generating every combination (size × color grids, date × store calendars).',
        ],
        query: 'SELECT c.color, s.size\nFROM colors c\nCROSS JOIN sizes s;',
        stage: {
          tables: [
            {
              name: 'colors',
              columns: ['color'],
              rows: [['red'], ['blue']],
            },
            {
              name: 'sizes',
              columns: ['size'],
              rows: [['S'], ['M']],
            },
            result(['color', 'size'], [
              ['red', 'S'],
              ['red', 'M'],
              ['blue', 'S'],
              ['blue', 'M'],
            ], '2 × 2 = 4 rows'),
          ],
          links: [
            { from: [0, 0], to: [2, 0], fromCol: 0, toCol: 0 },
            { from: [0, 0], to: [2, 1], fromCol: 0, toCol: 0 },
            { from: [0, 1], to: [2, 2], fromCol: 0, toCol: 0 },
            { from: [0, 1], to: [2, 3], fromCol: 0, toCol: 0 },
          ],
          note: 'no ON condition — every pairing happens',
        },
      },
      {
        short: 'Recap',
        kind: 'recap',
        title: 'Recap',
        body: ['FULL OUTER = never lose a row from either side. CROSS = never skip a pairing.'],
        blocks: [
          {
            type: 'checklist',
            items: [
              'FULL OUTER JOIN = LEFT ∪ RIGHT (unions in SQLite)',
              'CROSS JOIN = Cartesian product, no condition',
              'CROSS JOIN row count = rows(left) × rows(right)',
            ],
          },
        ],
      },
    ],
  },

  // -------------------------------------------------------------- SELF JOIN
  {
    id: 'self-join',
    title: 'Self JOIN: A Table Joined to Itself',
    summary:
      'Some relationships live inside one table — manager_id points at another row of the same table. Aliases let you join it to itself.',
    categoryId: 'joins',
    minutes: 7,
    goals: [
      { text: 'Recognize hierarchical data in one table', step: 1 },
      { text: 'Join a table to itself with aliases', step: 2 },
      { text: 'Query employee–manager pairs', step: 3 },
    ],
    query:
      'SELECT e.name AS employee, m.name AS manager\nFROM employees e\nJOIN employees m\n  ON e.manager_id = m.id;',
    tables: ['employees'],
    steps: [
      {
        short: 'One table, two roles',
        kind: 'concept',
        title: 'A column pointing into the same table',
        body: [
          '`employees.manager_id` stores the `id` of another employee — Sam’s manager is Nora, Leo’s is Mina.',
          'The relationship is **inside** the table. To read it as “employee → manager name”, the table must meet itself.',
        ],
        stage: {
          tables: [
            { ...table('employees'), keyCols: [col('employees', 'id'), mgrId], caption: 'manager_id points at another row here' },
          ],
          note: 'Sam → 1 (Nora), Leo → 5 (Mina), …',
        },
      },
      {
        short: 'Join to itself',
        kind: 'how',
        title: 'Two aliases, one table',
        body: [
          'The same table appears twice under two **aliases** — `e` (the employee side) and `m` (the manager side).',
          '`ON e.manager_id = m.id` draws a line from each employee to the row that manages them.',
        ],
        query:
          'SELECT e.name AS employee, m.name AS manager\nFROM employees e\nJOIN employees m\n  ON e.manager_id = m.id;',
        stage: {
          tables: [
            { ...table('employees', 'e'), keyCols: [mgrId] },
            { ...table('employees', 'm'), keyCols: [col('employees', 'id')] },
          ],
          links: (() => {
            const t = table('employees');
            const links: StageLink[] = [];
            t.rows.forEach((r, i) => {
              const m = r[mgrId];
              if (m !== null) links.push({ from: [0, i], to: [1, Number(m) - 1], fromCol: 4, toCol: 0 });
            });
            return links;
          })(),
          note: 'Nora and Mina manage others but have no manager row — INNER drops them',
        },
      },
      {
        short: 'Result',
        kind: 'how',
        title: 'Employee → manager pairs',
        body: [
          'Each matched pair becomes one result row. Use `LEFT JOIN` instead to keep bosses with a `NULL` manager.',
        ],
        query:
          'SELECT e.name AS employee, m.name AS manager\nFROM employees e\nJOIN employees m\n  ON e.manager_id = m.id;',
        stage: {
          tables: [
            result(['employee', 'manager'], [
              ['Sam', 'Nora'],
              ['Priya', 'Nora'],
              ['Leo', 'Mina'],
              ['Omar', 'Mina'],
            ], '4 pairs — bosses excluded by INNER'),
          ],
        },
      },
      {
        short: 'Top of the tree',
        kind: 'example',
        title: 'Finding the bosses',
        body: [
          'A self join is not always needed — sometimes the hierarchy itself answers the question: employees with `manager_id IS NULL` are top-level.',
        ],
        query: 'SELECT name\nFROM employees\nWHERE manager_id IS NULL;',
        stage: {
          tables: [
            (() => {
              const t = table('employees');
              return { ...t, states: t.rows.map((r) => (r[mgrId] === null ? ('match' as const) : ('dim' as const))) };
            })(),
          ],
          note: 'Nora and Mina — no manager above them',
        },
      },
      {
        short: 'Recap',
        kind: 'recap',
        title: 'Recap',
        body: ['Self joins turn row-to-row references inside one table into readable pairs.'],
        blocks: [
          {
            type: 'checklist',
            items: [
              'Same table twice, two aliases (e, m)',
              'ON connects the referencing column to the referenced key',
              'Great for org charts, categories-with-parent, before/after rows',
            ],
          },
        ],
      },
    ],
  },
];