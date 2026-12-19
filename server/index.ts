/**
 * SQL Visualized — single-process server.
 *
 * Express owns one port and serves everything:
 *   /api/*        → lessons catalog + SQLite playground
 *   everything else → the Next.js app (App Router) from web/
 *
 * Dev:  tsx watch server/index.ts   (NODE_ENV != production → Next dev mode)
 * Prod: node server/dist/index.js   (serves the `next build` output)
 */
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import next from 'next';
import { lessonsRouter } from './routes/lessons';
import { queryRouter } from './routes/query';
import { healthRouter } from './routes/health';

const dev = process.env.NODE_ENV !== 'production';
const port = Number(process.env.PORT ?? 3000);

/** Resolve the Next.js app directory from both src (dev) and dist (prod). */
function findWebDir(): string {
  const candidates = [
    path.resolve(process.cwd(), 'web'),
    path.join(__dirname, '..', 'web'),
    path.join(__dirname, '..', '..', 'web'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(path.join(c, 'app'))) return c;
  }
  throw new Error(`web/ app directory not found (looked in: ${candidates.join(', ')})`);
}

const webDir = findWebDir();
const nextApp = next({ dev, dir: webDir });
const nextHandler = nextApp.getRequestHandler();

nextApp
  .prepare()
  .then(() => {
    const server = express();
    server.disable('x-powered-by');
    server.use(express.json({ limit: '32kb' }));

    // API first, then delegate everything else to Next.js.
    server.use('/api/health', healthRouter);
    server.use('/api/lessons', lessonsRouter);
    server.use('/api/query', queryRouter);
    server.use('/api', (_req, res) => res.status(404).json({ error: 'Unknown API endpoint' }));

    server.all('*', (req, res) => nextHandler(req, res));

    server.listen(port, () => {
      // eslint-disable-next-line no-console
      console.log(`\n  SQL Visualized  →  http://localhost:${port}`);
      console.log(`  mode: ${dev ? 'development' : 'production'} · web dir: ${webDir}\n`);
    });
  })
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error('Failed to start server:', err);
    process.exit(1);
  });