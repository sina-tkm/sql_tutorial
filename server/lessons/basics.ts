import type { Lesson } from './types';
import { col, keep, markMatch, result, sortBy, table, where } from './seed';

const nameCol = col('customers', 'name');
const countryCol = col('customers', 'country');

export const basicsLessons: Lesson[] = [
  // ---------------------------------------------------------------- SELECT
  {
    id: 'select',
    title: 'SELECT: Choosing Columns',
    summary:
      'Every query starts with SELECT. It picks which columns of a table you want to see — nothing more, nothing less.',
    categoryId: 'basics',
    minutes: 6,
    goals: [
      { text: 'What a SELECT statement does', step: 1 },
      { text: 'Choose specific columns instead of all of them', step: 2 },
      { text: 'Rename columns with AS (aliases)', step: 3 },
      { text: 'Select everything with *', step: 4 },
    ],
    query: 'SELECT name, country\nFROM customers;',
    tables: ['customers'],
    steps: [
      {
        short: 'The table',
        kind: 'concept',
        title: 'Meet the customers table',
        body: [
          'A table stores data in **rows** and **columns**. Every row is one record — here, one customer — and every column is one field about that record.',
          'A `SELECT` statement reads from a table and returns exactly the columns you ask for, as a new result set.',
        ],
        stage: {
          tables: [table('customers')],
          note: 'customers — 7 rows, 4 columns',
        },
      },
      {
        short: 'Pick columns',
        kind: 'how',
        title: 'Choosing columns',
        body: [
          'List the columns you want after `SELECT`, separated by commas. The order you list them is the order they appear in the result.',
          'Here we only care about **who** and **where** — so we ask for `name` and `country` and leave `id` and `city` out.',
        ],
        query: 'SELECT name, country\nFROM customers;',
        stage: {
          tables: [
            { ...table('customers'), keyCols: [nameCol, countryCol], caption: 'we ask for these two columns' },
            result(['name', 'country'], [
              ['Alice', 'Germany'],
              ['Bruno', 'France'],
              ['Chloe', 'Germany'],
              ['Diego', 'Spain'],
              ['Elena', 'Italy'],
              ['Farid', 'France'],
              ['Gita', 'India'],
            ], 'the result set'),
          ],
        },
      },
      {
        short: 'Aliases',
        kind: 'example',
        title: 'Renaming with AS',
        body: [
          '`AS` gives a column a friendly name in the result — without changing the table itself.',
          'Aliases make output readable and are required when you compute expressions (`SUM(price) AS total`).',
        ],
        query: 'SELECT name AS customer, country AS home\nFROM customers;',
        stage: {
          tables: [
            result(['customer', 'home'], [
              ['Alice', 'Germany'],
              ['Bruno', 'France'],
              ['Chloe', 'Germany'],
              ['Diego', 'Spain'],
              ['Elena', 'Italy'],
              ['Farid', 'France'],
              ['Gita', 'India'],
            ], 'same data, nicer headers'),
          ],
        },
      },
      {
        short: 'Everything',
        kind: 'example',
        title: 'SELECT * — all columns',
        body: [
          'The star `*` means “every column”. It is handy while exploring, but in real code prefer listing columns: it is faster, clearer, and does not break when the table changes.',
        ],
        query: 'SELECT *\nFROM customers;',
        stage: {
          tables: [table('customers', undefined)],
          note: 'all 4 columns come back, in table order',
        },
      },
      {
        short: 'Recap',
        kind: 'recap',
        title: 'Recap',
        body: ['SELECT is the read half of SQL — it never changes the table, it only shapes what you see.'],
        blocks: [
          {
            type: 'checklist',
            items: [
              'SELECT column1, column2 FROM table — pick columns',
              'AS renames a column in the result',
              'SELECT * grabs every column — fine to explore, avoid in production code',
            ],
          },
        ],
      },
    ],
  },

  // ----------------------------------------------------------------- WHERE
  {
    id: 'where',
    title: 'WHERE: Filtering Rows',
    summary:
      'WHERE keeps only the rows that match a condition — equality, ranges, lists, patterns, NULL checks and AND / OR / NOT.',
    categoryId: 'basics',
    minutes: 8,
    goals: [
      { text: 'Filter rows with a simple condition', step: 2 },
      { text: 'Use comparison operators and BETWEEN / IN / LIKE', step: 4 },
      { text: 'Combine conditions with AND, OR, NOT and IS NULL', step: 5 },
    ],
    query: "SELECT *\nFROM customers\nWHERE country = 'Germany';",
    tables: ['customers', 'products', 'employees'],
    steps: [
      {
        short: 'The question',
        kind: 'concept',
        title: 'Filtering with WHERE',
        body: [
          'You rarely want an entire table. `WHERE` adds a condition: only rows where it is **true** survive; the rest are dropped.',
          'Our question: *which customers are from Germany?* The condition goes in the `country` column.',
        ],
        stage: {
          tables: [{ ...table('customers'), keyCols: [countryCol] }],
          note: '7 rows go in — how many come out?',
        },
      },
      {
        short: 'Match rows',
        kind: 'how',
        title: 'The condition is tested per row',
        body: [
          'SQLite tests the condition **for every row**, one by one.',
          'Alice and Chloe match — their `country` is exactly `Germany`. Everyone else fails the test.',
        ],
        query: "SELECT *\nFROM customers\nWHERE country = 'Germany';",
        stage: {
          tables: [markMatch(table('customers'), where(table('customers'), (r) => r[countryCol] === 'Germany'))],
          note: 'matching rows light up, the rest are set aside',
        },
      },
      {
        short: 'Keep matches',
        kind: 'how',
        title: 'Only matches are returned',
        body: [
          'The result contains **only** the rows that passed. Two rows in, two rows out — the other five never reach you.',
        ],
        query: "SELECT *\nFROM customers\nWHERE country = 'Germany';",
        stage: {
          tables: [
            keep(
              table('customers'),
              where(table('customers'), (r) => r[countryCol] === 'Germany'),
            ),
          ],
          note: '2 rows returned',
        },
      },
      {
        short: 'Operators',
        kind: 'example',
        title: 'Beyond equality',
        body: [
          'The same machinery supports the whole operator family: `<>` (not equal), `>` `<` `>=` `<=`, `BETWEEN a AND b` (inclusive range), `IN (list)` and `LIKE` (patterns: `%` = any run of characters, `_` = one character).',
          'Example: products priced **between 30 and 100**.',
        ],
        query: 'SELECT *\nFROM products\nWHERE price BETWEEN 30 AND 100;',
        stage: {
          tables: [
            markMatch(table('products'), where(table('products'), (r) => Number(r[col('products', 'price')]) >= 30 && Number(r[col('products', 'price')]) <= 100)),
          ],
          note: 'Keyboard (59) and Lamp (39) are in range',
        },
      },
      {
        short: 'AND / OR / NULL',
        kind: 'example',
        title: 'Combining conditions',
        body: [
          '`AND` needs **all** conditions true, `OR` needs **any**, `NOT` flips a condition.',
          'NULL is “unknown”, so it never equals anything — test it with `IS NULL` / `IS NOT NULL`, never with `= NULL`.',
        ],
        query:
          "SELECT * FROM customers WHERE country = 'Germany' AND city = 'Berlin';\n\nSELECT * FROM employees WHERE manager_id IS NULL;",
        stage: {
          tables: [
            { ...markMatch(table('customers'), [0]), caption: 'Germany AND Berlin → only Alice' },
            { ...markMatch(table('employees'), where(table('employees'), (r) => r[col('employees', 'manager_id')] === null)), caption: 'manager_id IS NULL → Nora & Mina (top of the ladder)' },
          ],
        },
      },
      {
        short: 'Recap',
        kind: 'recap',
        title: 'Recap',
        body: ['WHERE is a per-row yes/no test. Everything downstream of it only ever sees the survivors.'],
        blocks: [
          {
            type: 'checklist',
            items: [
              '= <> > < >= <= compare values',
              'BETWEEN a AND b is an inclusive range',
              'IN (a, b, c) matches a list; LIKE matches patterns (% and _)',
              'IS NULL / IS NOT NULL for missing values — never = NULL',
              'AND / OR / NOT combine conditions',
            ],
          },
        ],
      },
    ],
  },

  // --------------------------------------------------- ORDER BY / LIMIT
  {
    id: 'order-by-limit',
    title: 'ORDER BY, LIMIT & OFFSET',
    summary:
      'Tables have no natural order. ORDER BY sorts the result, LIMIT caps how many rows come back, OFFSET skips a starting number.',
    categoryId: 'basics',
    minutes: 6,
    goals: [
      { text: 'Sort results with ORDER BY (ASC / DESC)', step: 2 },
      { text: 'Cap the result size with LIMIT', step: 3 },
      { text: 'Skip rows with OFFSET (paging)', step: 4 },
    ],
    query: 'SELECT *\nFROM employees\nORDER BY salary DESC\nLIMIT 3;',
    tables: ['employees'],
    steps: [
      {
        short: 'No order',
        kind: 'concept',
        title: 'Rows arrive unordered',
        body: [
          'A table is a **set** — SQL makes no promise about row order unless you ask.',
          'If you need a sequence (top earners, newest first), say so explicitly with `ORDER BY`.',
        ],
        stage: {
          tables: [table('employees')],
          note: 'storage order — not sorted by anything useful',
        },
      },
      {
        short: 'Sort',
        kind: 'how',
        title: 'ORDER BY salary DESC',
        body: [
          '`ORDER BY salary DESC` rearranges the result so the **highest salary comes first**. `ASC` (the default) goes the other way.',
          'You can sort by several columns — later columns break ties.',
        ],
        query: 'SELECT *\nFROM employees\nORDER BY salary DESC;',
        stage: {
          tables: [sortBy(table('employees'), col('employees', 'salary'), 'desc').snap],
          note: 'Nora (9000) on top, Omar (5000) at the bottom',
        },
      },
      {
        short: 'Limit',
        kind: 'how',
        title: 'LIMIT 3 — stop after three',
        body: [
          '`LIMIT 3` keeps only the **first three rows** of the ordered result — the three highest paid employees.',
          'This is how “top N” questions are asked.',
        ],
        query: 'SELECT *\nFROM employees\nORDER BY salary DESC\nLIMIT 3;',
        stage: {
          tables: [
            (() => {
              const s = sortBy(table('employees'), col('employees', 'salary'), 'desc');
              return { ...keep(s.snap, [0, 1, 2]), caption: 'LIMIT 3' };
            })(),
          ],
          note: '3 of 6 rows returned',
        },
      },
      {
        short: 'Offset',
        kind: 'example',
        title: 'OFFSET — skip the first rows',
        body: [
          '`LIMIT 2 OFFSET 2` skips the first two rows and returns the next two — the classic way to build **pages** of results (page 3 = OFFSET 20 LIMIT 10, for example).',
        ],
        query: 'SELECT *\nFROM employees\nORDER BY salary DESC\nLIMIT 2 OFFSET 2;',
        stage: {
          tables: [
            (() => {
              const s = sortBy(table('employees'), col('employees', 'salary'), 'desc');
              const marked = { ...s.snap, states: s.snap.rows.map((_, i) => (i >= 2 && i < 4 ? ('match' as const) : ('dim' as const))) };
              return marked;
            })(),
          ],
          note: 'skip positions 1–2, return positions 3–4 (Mina, Priya)',
        },
      },
      {
        short: 'Recap',
        kind: 'recap',
        title: 'Recap',
        body: ['Order and size are part of the query, not an afterthought — always state them when they matter.'],
        blocks: [
          {
            type: 'checklist',
            items: [
              'ORDER BY col [ASC|DESC] sorts the result',
              'LIMIT n caps the number of rows',
              'OFFSET m skips m rows before LIMIT applies',
              'LIMIT + OFFSET = pagination',
            ],
          },
        ],
      },
    ],
  },

  // ------------------------------------------------------------- DISTINCT
  {
    id: 'distinct',
    title: 'DISTINCT: Removing Duplicates',
    summary:
      'DISTINCT collapses duplicate rows into one — useful for “which values exist?” questions over repeated data.',
    categoryId: 'basics',
    minutes: 5,
    goals: [
      { text: 'Spot duplicate values in a column', step: 1 },
      { text: 'Collapse duplicates with DISTINCT', step: 3 },
      { text: 'Combine DISTINCT with multiple columns', step: 4 },
    ],
    query: 'SELECT DISTINCT country\nFROM customers;',
    tables: ['customers'],
    steps: [
      {
        short: 'Duplicates',
        kind: 'concept',
        title: 'The same value, many times',
        body: [
          'Real tables repeat values: several customers share a country. If you only want to know **which countries exist**, the repeats are noise.',
        ],
        stage: {
          tables: [{ ...table('customers'), keyCols: [countryCol] }],
          note: 'Germany appears twice, France twice — the rest once',
        },
      },
      {
        short: 'See the groups',
        kind: 'how',
        title: 'Rows that share a value',
        body: [
          'Rows with the same `country` form a family. `DISTINCT` will keep **one row per family**.',
        ],
        query: 'SELECT DISTINCT country\nFROM customers;',
        stage: {
          tables: [
            (() => {
              const t = table('customers');
              const groups = t.rows.map((r) => ['Germany', 'France', 'Germany', 'Spain', 'Italy', 'France', 'India'].indexOf(String(r[countryCol])));
              return { ...t, groups };
            })(),
          ],
          note: 'same color = same country = one row after DISTINCT',
        },
      },
      {
        short: 'Collapse',
        kind: 'how',
        title: 'One row per unique value',
        body: [
          'The duplicates disappear; each country is listed **exactly once**, in first-seen order.',
        ],
        query: 'SELECT DISTINCT country\nFROM customers;',
        stage: {
          tables: [
            result(['country'], [['Germany'], ['France'], ['Spain'], ['Italy'], ['India']], '5 unique countries'),
          ],
        },
      },
      {
        short: 'Combinations',
        kind: 'example',
        title: 'DISTINCT over several columns',
        body: [
          'With several columns, DISTINCT removes rows that are identical **in all of them** — `(country, city)` pairs, not just countries.',
        ],
        query: 'SELECT DISTINCT country, city\nFROM customers;',
        stage: {
          tables: [
            result(['country', 'city'], [
              ['Germany', 'Berlin'],
              ['France', 'Paris'],
              ['Germany', 'Munich'],
              ['Spain', 'Madrid'],
              ['Italy', 'Rome'],
              ['France', 'Lyon'],
              ['India', 'Delhi'],
            ], 'every pair is unique — nothing removed'),
          ],
          note: 'Berlin and Munich are both Germany, but different cities → both survive',
        },
      },
      {
        short: 'Recap',
        kind: 'recap',
        title: 'Recap',
        body: ['DISTINCT is a set operation on rows — cheap on small tables, expensive on huge ones.'],
        blocks: [
          {
            type: 'checklist',
            items: [
              'SELECT DISTINCT col removes duplicate values',
              'With multiple columns, whole-row duplicates are removed',
              'Prefer GROUP BY when you also need counts or aggregates',
            ],
          },
        ],
      },
    ],
  },
];

