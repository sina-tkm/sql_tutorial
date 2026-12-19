# 🗄️ SQL Visualized

Learn SQL by **watching it happen** — a visual, animated course where every query is
stepped through on real sample data: rows highlight, filter, join, group and transform.

A visual clone of [OS Visualized](https://os-visualized.vercel.app) (same theme, layout,
components, navigation, typography, spacing, colors and dark/light behavior), rebuilt with
**SQL content** instead of operating systems.

## Features

- **23 animated lessons / 123 steps** in 6 categories:
  Basics · Aggregation · Joins · Modifying Data · Schema · Advanced
  (SELECT, WHERE, ORDER BY/LIMIT/OFFSET, DISTINCT, aggregates, GROUP BY, HAVING,
  INNER/LEFT/RIGHT/FULL/CROSS/SELF joins, INSERT, UPDATE, DELETE, CREATE/ALTER/DROP,
  indexes, subqueries, CTEs, window functions, set operations, CASE WHEN, transactions)
- **Step-by-step data visualizations** — every lesson animates what the query does to the
  data: matched rows light up and the rest fade for `WHERE`, join lines connect key
  columns, rows collapse into colored groups for `GROUP BY`, running totals accumulate
  for window functions, and more.
- **Playback controls** — play / pause / replay / speed (0.5×–2×), step pills, prev/next,
  keyboard shortcuts (`←`/`→` steps, `Space` play/pause, `R` replay, `Ctrl K` search).
- **Try-it SQL playground on every lesson** — run `SELECT`/`INSERT`/`UPDATE`/`DELETE`
  against a fresh in-memory SQLite database seeded with sample tables
  (customers, products, orders, employees, accounts).
- **Dark/light theme** with system-preference detection and no flash of wrong theme.
- **Fully responsive** — desktop three-column course layout, mobile drawer + stacked view.
- **Single process, single port** — one Express server serves both the Next.js pages and
  the `/api/*` endpoints.

## Quick start

```bash
npm install
npm run dev
# → http://localhost:3000
```

That one command starts the Node backend **and** Next.js together on a single port.

### Commands

| Command         | What it does                                                        |
| --------------- | ------------------------------------------------------------------- |
| `npm run dev`   | Dev server: Express + Next.js (hot reload) on http://localhost:3000 |
| `npm run build` | Production build: `next build` + compile server TypeScript          |
| `npm start`     | Production server (same single port)                                |
| `npm run lint`  | ESLint (next/core-web-vitals)                                       |
| `npm run typecheck` | TypeScript check for server + web                               |

Set `PORT` to change the port (e.g. `PORT=8080 npm start`).

## Architecture

```
sql-visualized/
├─ package.json            # root scripts (dev/build/start/lint/typecheck)
├─ scripts/copy-worker.js  # build helper: copies the JS query worker into dist
├─ server/                 # Node.js backend + custom Next server (TypeScript)
│  ├─ index.ts             # Express app: /api/* routes, everything else → Next.js
│  ├─ routes/              # lessons, query (rate-limited), health
│  ├─ db/
│  │  ├─ runner.ts         # input validation, worker spawn, 2.5s timeout
│  ││  ├─ queryWorker.mjs  # runs ONE statement on a fresh in-memory SQLite DB
│  │  └─ seed.ts           # re-exports the sample-dataset SQL generation
│  └─ lessons/             # lesson content (canonical source, served by the API)
│     ├─ types.ts          # lesson/step/stage contract
│     ├─ seed.ts           # sample dataset + snapshot helpers + SQL generation
│     ├─ basics.ts … advanced.ts   # the 23 lessons
│     └─ index.ts          # categories, catalog, lookups
├─ web/                    # Next.js App Router app (TypeScript)
│  ├─ app/                 # layout, home page, lesson pages, globals.css (design system)
│  ├─ components/          # Header, Finder, Sidebar, LessonView, Stage, StepCard, …
│  ├─ lib/                 # API client, progress persistence, type mirror
│  └─ public/              # favicon.svg, og.png
├─ Dockerfile
└─ README.md
```

**One command runs everything.** `server/index.ts` creates the Next app with
`next({ dev, dir: web })`, calls `app.prepare()`, mounts the API routes under `/api/*`,
and delegates every other request to Next's request handler — so a single process exposes
both the web pages and the API on one port.

### API

| Endpoint              | Method | Description                                              |
| --------------------- | ------ | -------------------------------------------------------- |
| `/api/health`         | GET    | Liveness check                                           |
| `/api/lessons`        | GET    | Lesson catalog grouped by category                       |
| `/api/lessons/:slug`  | GET    | Full lesson content incl. animation steps                |
| `/api/query`          | POST   | Run one statement in the playground: `{ "sql": "…" }`    |

### Playground safety

- **Fresh database per request** — every query runs against a brand-new in-memory SQLite
  DB seeded from the sample dataset; nothing persists between requests.
- **Single statement only** — multiple statements are rejected.
- **Statement allow-list** — only `SELECT`, `WITH`, `INSERT`, `UPDATE`, `DELETE`.
  `ATTACH` / `PRAGMA` / file access / DDL are blocked.
- **Time limit** — queries run in a worker thread and are terminated after 2.5 s
  (`QUERY_TIMEOUT_MS` to change).
- **Row cap** — result sets are capped at 500 rows.
- **Rate limiting** — 30 queries/minute/IP.
- Input length validated (max 4000 chars); body size limited to 32 kB.

## Deployment

⚠️ **This app uses a custom Next.js server, so it will not work on Vercel/Netlify** (platforms
that only run `next start`-less builds). Deploy it anywhere that runs a long-lived Node
process:

- **Railway / Render / Fly.io** — point the service at this repo; build `npm run build`,
  start `npm start`, expose `$PORT` (default 3000).
- **Docker**:

  ```bash
  docker build -t sql-visualized .
  docker run -p 3000:3000 sql-visualized
  ```

When deploying, update the OpenGraph `url`/`images` in `web/app/layout.tsx` to your real
domain (social scrapers need absolute URLs).

## Design

The visual language is ported from the reference site: warm cream light theme
(`#fef4ec`) with a terracotta accent (`#cf7b57`), warm dark theme (`#1a1817`), Inter
typeface, 64 px header, 276 px sidebar, 345 px aside, 9/12/16 px radii, and the same
component vocabulary (course TOC with progress meter, kind badges, step cards, bottom
stepper bar, Ctrl K finder, theme toggle). Design tokens live in
`web/app/globals.css`.

## Notes & deviations from the reference

- The reference opens **directly into its lesson viewer** (hash routes `#/<lesson>/<step>`).
  This project follows the task brief and adds a **home landing page** (hero + category
  grid) at `/`; lesson pages live at `/lessons/<slug>?step=N`.
- The reference has no SQL playground; the **Try-it editor** on each lesson (backed by
  `/api/query`) is an addition required by the task brief.
- Lesson data lives in `server/lessons/` (not `web/lib/lessons/`) so the API can serve it
  as the single source of truth; `web/lib/types.ts` mirrors the contract.
- `server/db/queryWorker.mjs` is plain JavaScript on purpose: Node worker threads do not
  inherit tsx's TypeScript loader, so the worker must be runnable by bare `node` in dev
  and prod alike (the build copies it into `server/dist/db/`).
- Playground/Exercises/Reference header tabs are "coming soon" placeholders, exactly as
  they are on the reference site.