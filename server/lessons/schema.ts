import type { Lesson, StageLink } from './types';
import { col, table } from './seed';

export const schemaLessons: Lesson[] = [
  // ---------------------------------------------------------- CREATE TABLE
  {
    id: 'create-table',
    title: 'CREATE TABLE: Blueprints & Constraints',
    summary:
      'Tables are declared before they hold data: columns, types, keys and constraints turn a grid into a model.',
    categoryId: 'schema',
    minutes: 8,
    goals: [
      { text: 'Declare a table with CREATE TABLE', step: 1 },
      { text: 'Pick sensible data types', step: 2 },
      { text: 'Apply PRIMARY KEY, FOREIGN KEY and other constraints', step: 3 },
      { text: 'See how foreign keys connect tables', step: 4 },
    ],
    query:
      "CREATE TABLE orders (\n  id          INTEGER PRIMARY KEY,\n  customer_id INTEGER NOT NULL REFERENCES customers(id),\n  product_id  INTEGER NOT NULL REFERENCES products(id),\n  quantity    INTEGER NOT NULL CHECK (quantity > 0),\n  order_date  TEXT    NOT NULL DEFAULT (date('now')),\n  status      TEXT    NOT NULL DEFAULT 'pending'\n);",
    tables: ['customers', 'orders', 'products'],
    steps: [
      {
        short: 'Blueprint',
        kind: 'concept',
        title: 'Declare the shape first',
        body: [
          'Before data can flow, the table must exist: `CREATE TABLE` declares its **name, columns and types**.',
          'This is the orders table of our sample database, declared in one statement.',
        ],
        blocks: [
          {
            type: 'code',
            lang: 'sql',
            lines: [
              'CREATE TABLE orders (',
              '  id          INTEGER PRIMARY KEY,',
              '  customer_id INTEGER NOT NULL REFERENCES customers(id),',
              '  product_id  INTEGER NOT NULL REFERENCES products(id),',
              '  quantity    INTEGER NOT NULL CHECK (quantity > 0),',
              "  order_date  TEXT    NOT NULL DEFAULT (date('now')),",
              "  status      TEXT    NOT NULL DEFAULT 'pending'",
              ');',
            ],
          },
        ],
        stage: {
          tables: [table('orders')],
          note: 'the data this blueprint holds',
        },
      },
      {
        short: 'Types',
        kind: 'example',
        title: 'Data types',
        body: [
          'SQLite uses flexible types: **INTEGER**, **TEXT**, **REAL** (floats), **BLOB** (raw bytes) and **NUMERIC**. It even tolerates “wrong” types — but your queries (and other databases) will not be forgiving.',
        ],
        blocks: [],
        stage: {
          tables: [
            {
              name: 'types in use',
              columns: ['column', 'type', 'why'],
              rows: [
                ['customers.id', 'INTEGER', 'sequential key'],
                ['customers.name', 'TEXT', 'words'],
                ['products.price', 'INTEGER', 'whole cents — no float rounding'],
                ['orders.order_date', 'TEXT', "ISO dates sort correctly as 'YYYY-MM-DD'"],
              ],
              result: true,
            },
          ],
        },
      },
      {
        short: 'Constraints',
        kind: 'how',
        title: 'Rules the database enforces',
        body: [
          'Constraints are promises attached to columns. The database rejects any row that breaks them — bad data never gets in.',
        ],
        blocks: [
          {
            type: 'checklist',
            items: [
              'PRIMARY KEY — unique, not-null row identity',
              'NOT NULL — the column must have a value',
              'UNIQUE — no two rows may share the value',
              'CHECK (expr) — arbitrary row-level rule',
              'DEFAULT expr — value used when none is given',
              'REFERENCES t(id) — FOREIGN KEY into another table',
            ],
          },
        ],
        stage: {
          tables: [
            {
              name: 'orders schema',
              columns: ['column', 'type', 'constraints'],
              rows: [
                ['id', 'INTEGER', 'PRIMARY KEY'],
                ['customer_id', 'INTEGER', 'NOT NULL, FK → customers.id'],
                ['product_id', 'INTEGER', 'NOT NULL, FK → products.id'],
                ['quantity', 'INTEGER', 'NOT NULL, CHECK > 0'],
                ['order_date', 'TEXT', "NOT NULL, DEFAULT date('now')"],
                ['status', 'TEXT', "NOT NULL, DEFAULT 'pending'"],
              ],
              result: true,
            },
          ],
        },
      },
      {
        short: 'Relationships',
        kind: 'concept',
        title: 'Foreign keys connect tables',
        body: [
          '`REFERENCES customers(id)` means: every `customer_id` must exist in `customers`. The arrow is the relationship — the same one JOINs travel along.',
          'Note: SQLite does not **enforce** foreign keys unless `PRAGMA foreign_keys = ON` is set per connection — other databases enforce them by default.',
        ],
        stage: {
          tables: [
            { ...table('customers', 'c'), keyCols: [col('customers', 'id')] },
            { ...table('orders', 'o'), keyCols: [col('orders', 'customer_id')] },
          ],
          links: (() => {
            const o = table('orders');
            const links: StageLink[] = [];
            o.rows.forEach((r, i) => {
              const cid = Number(r[col('orders', 'customer_id')]);
              if (cid >= 1 && cid <= 7) links.push({ from: [1, i], to: [0, cid - 1], fromCol: 1, toCol: 0 });
            });
            return links;
          })(),
          note: 'every arrow must point at an existing customer row',
        },
      },
      {
        short: 'Recap',
        kind: 'recap',
        title: 'Recap',
        body: ['A good schema is a good query: types and constraints make wrong data impossible to store.'],
        blocks: [
          {
            type: 'checklist',
            items: [
              'CREATE TABLE name (column type constraint, …)',
              'PRIMARY KEY identifies rows; FOREIGN KEY references other tables',
              'NOT NULL / UNIQUE / CHECK / DEFAULT guard values',
              'SQLite FK enforcement needs PRAGMA foreign_keys = ON',
            ],
          },
        ],
      },
    ],
  },

  // ----------------------------------------------------------- ALTER / DROP
  {
    id: 'alter-drop',
    title: 'ALTER TABLE & DROP TABLE',
    summary:
      'Schemas evolve: add columns, rename tables, and — when you truly mean it — drop them.',
    categoryId: 'schema',
    minutes: 6,
    goals: [
      { text: 'Add a column with ALTER TABLE', step: 2 },
      { text: 'Know what SQLite can and cannot ALTER', step: 3 },
      { text: 'Remove a table with DROP TABLE', step: 4 },
    ],
    query: 'ALTER TABLE customers\nADD COLUMN email TEXT;',
    tables: ['customers'],
    steps: [
      {
        short: 'Current shape',
        kind: 'concept',
        title: 'The customers table today',
        body: [
          'Real schemas change: a new feature needs a new column. `ALTER TABLE` modifies an existing table without touching the data already in it.',
        ],
        stage: {
          tables: [
            table('customers'),
            {
              name: 'customers schema',
              columns: ['column', 'type'],
              rows: [
                ['id', 'INTEGER'],
                ['name', 'TEXT'],
                ['country', 'TEXT'],
                ['city', 'TEXT'],
              ],
              result: true,
            },
          ],
        },
      },
      {
        short: 'ADD COLUMN',
        kind: 'how',
        title: 'ALTER TABLE … ADD COLUMN',
        body: [
          'One new column appears — existing rows get `NULL` (or the DEFAULT) for it. No rewrite of old data needed.',
        ],
        query: 'ALTER TABLE customers\nADD COLUMN email TEXT;',
        stage: {
          tables: [
            (() => {
              const t = table('customers');
              t.columns.push('email');
              t.rows = t.rows.map((r) => [...r, null]);
              return t;
            })(),
            {
              name: 'customers schema',
              columns: ['column', 'type'],
              rows: [
                ['id', 'INTEGER'],
                ['name', 'TEXT'],
                ['country', 'TEXT'],
                ['city', 'TEXT'],
                ['email', 'TEXT  ← new'],
              ],
              result: true,
            },
          ],
          note: 'existing rows: email = NULL',
        },
      },
      {
        short: 'Limits',
        kind: 'tradeoff',
        title: 'What SQLite can ALTER',
        body: [
          'SQLite is deliberately limited: `ADD COLUMN`, `RENAME TO`, and (since 3.35) `DROP COLUMN` / `RENAME COLUMN`. Anything fancier means creating a new table, copying data, and swapping names.',
        ],
        blocks: [
          {
            type: 'code',
            lang: 'sql',
            lines: [
              'ALTER TABLE customers ADD COLUMN email TEXT;',
              'ALTER TABLE customers RENAME TO clients;',
              'ALTER TABLE clients DROP COLUMN city;   -- SQLite ≥ 3.35',
            ],
          },
          {
            type: 'callout',
            tone: 'tip',
            text: 'Changing a column type usually means: CREATE the new table → INSERT … SELECT the data → DROP the old → RENAME. Boring, but safe.',
          },
        ],
      },
      {
        short: 'DROP TABLE',
        kind: 'problem',
        title: 'DROP is forever',
        body: [
          '`DROP TABLE` removes the table **and all its rows, indexes and constraints** in one move. There is no recycle bin.',
        ],
        blocks: [
          {
            type: 'callout',
            tone: 'warning',
            text: 'DROP TABLE customers; -- the table is gone: structure, data, everything. Wrap schema changes in a transaction when your tooling supports it, and keep backups.',
          },
        ],
        stage: {
          tables: [
            {
              ...table('customers'),
              rows: [],
              states: [],
              caption: 'gone — structure and data together',
            },
          ],
        },
      },
      {
        short: 'Recap',
        kind: 'recap',
        title: 'Recap',
        body: ['ALTER evolves a table in place; DROP ends it. Prefer additive changes.'],
        blocks: [
          {
            type: 'checklist',
            items: [
              'ALTER TABLE t ADD COLUMN col type',
              'RENAME TO renames the table; DROP COLUMN removes one (SQLite ≥ 3.35)',
              'Type changes = new table + copy + swap',
              'DROP TABLE removes everything — permanently',
            ],
          },
        ],
      },
    ],
  },

  // --------------------------------------------------------------- INDEXES
  {
    id: 'indexes',
    title: 'Indexes: Skipping the Scan',
    summary:
      'Without an index, finding rows means reading every one. An index is a sorted side-lookup that turns a scan into a jump.',
    categoryId: 'schema',
    minutes: 7,
    goals: [
      { text: 'See what a full table scan costs', step: 1 },
      { text: 'Build an index and read it like a book', step: 2 },
      { text: 'Watch an indexed lookup skip straight to the answer', step: 3 },
      { text: 'Weigh read speed against write cost', step: 4 },
    ],
    query:
      "CREATE INDEX idx_customers_country\n  ON customers (country);\n\nSELECT * FROM customers\nWHERE country = 'Germany';",
    tables: ['customers'],
    steps: [
      {
        short: 'The scan',
        kind: 'problem',
        title: 'Without an index: read everything',
        body: [
          "The `WHERE country = 'Germany'` condition with no index forces SQLite to open **every row** and check it — a full table scan.",
          'Fine for 7 rows. At 7 million, you are reading 7 million rows to keep 2.',
        ],
        query: "SELECT * FROM customers WHERE country = 'Germany';",
        stage: {
          tables: [
            (() => {
              const t = table('customers');
              return {
                ...t,
                states: t.rows.map((_, i) => (i <= 2 ? ('match' as const) : ('dim' as const))),
                caption: 'scan in progress… row 1 checked, row 2 checked, row 3 matches',
              };
            })(),
          ],
          note: '7 rows checked to find 2 — every single one is read',
        },
      },
      {
        short: 'Build index',
        kind: 'how',
        title: 'CREATE INDEX',
        body: [
          'An index is a **separate sorted structure**: each distinct value, with the row ids that carry it — like a book’s index, kept permanently up to date.',
        ],
        query: 'CREATE INDEX idx_customers_country\n  ON customers (country);',
        stage: {
          tables: [
            {
              name: 'idx_customers_country',
              columns: ['country', 'row ids'],
              rows: [
                ['France', '2, 6'],
                ['Germany', '1, 3'],
                ['India', '7'],
                ['Italy', '5'],
                ['Spain', '4'],
              ],
              result: true,
              caption: 'sorted by country — built once, maintained on every write',
            },
          ],
        },
      },
      {
        short: 'The jump',
        kind: 'how',
        title: 'Lookup: find → jump → done',
        body: [
          'Now the query **binary-searches** the sorted index (France → Germany: a couple of comparisons), lands on `Germany → 1, 3`, and reads only those rows.',
          '2 rows checked instead of 7 — and the gap grows with every row you add.',
        ],
        query: "SELECT * FROM customers WHERE country = 'Germany';",
        stage: {
          tables: (() => {
            const idx = {
                name: 'idx_customers_country',
                columns: ['country', 'row ids'],
                rows: [
                  ['France', '2, 6'],
                  ['Germany', '1, 3'],
                  ['India', '7'],
                  ['Italy', '5'],
                  ['Spain', '4'],
                ],
                result: true,
                states: ['normal', 'match', 'dim', 'dim', 'dim'] as ('normal' | 'match' | 'dim')[],
              };
              const t = table('customers');
              return [
                idx,
                {
                  ...t,
                  states: t.rows.map((_, i) => (i === 0 || i === 2 ? ('match' as const) : ('dim' as const))),
                  caption: 'only rows 1 and 3 are read',
                },
              ];
          })(),
          links: [
            { from: [0, 1], to: [1, 0], fromCol: 1, toCol: 0 },
            { from: [0, 1], to: [1, 2], fromCol: 1, toCol: 0 },
          ],
          note: 'index hit → direct row access',
        },
      },
      {
        short: 'Trade-offs',
        kind: 'tradeoff',
        title: 'Indexes are not free',
        body: [
          'Every index speeds up **reads** but slows down **writes** (each INSERT/UPDATE/DELETE must also update the index) and uses disk space.',
        ],
        blocks: [
          {
            type: 'compare',
            left: { title: 'Index helps', lines: ['columns in WHERE / JOIN / ORDER BY', 'large tables', 'read-heavy workloads'] },
            right: { title: 'Index hurts', lines: ['very write-heavy tables', 'small tables (scan is already fast)', 'low-cardinality columns alone'] },
          },
        ],
        query: 'DROP INDEX idx_customers_country;  -- remove when not worth it',
      },
      {
        short: 'Recap',
        kind: 'recap',
        title: 'Recap',
        body: ['An index trades storage and write speed for reads that skip entire tables.'],
        blocks: [
          {
            type: 'checklist',
            items: [
              'No index → full table scan (every row read)',
              'CREATE INDEX builds a sorted lookup structure',
              'Lookup = search index + read only matching rows',
              'Writes get slower; index the columns you actually filter on',
            ],
          },
        ],
      },
    ],
  },
];