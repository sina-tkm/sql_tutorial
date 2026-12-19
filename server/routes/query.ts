import { Router, type Request, type Response } from 'express';
import { runQuery } from '../db/runner';

export const queryRouter = Router();

/**
 * Tiny fixed-window rate limiter (no extra dependency):
 * 30 queries / minute / IP. Enough for a lesson playground, hostile to floods.
 */
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 30;
const hits = new Map<string, { count: number; resetAt: number }>();

function rateLimited(req: Request): boolean {
  const key = req.ip ?? 'unknown';
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || now > entry.resetAt) {
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_PER_WINDOW;
}

// prune expired entries occasionally so the map cannot grow without bound
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of hits) {
    if (now > entry.resetAt) hits.delete(key);
  }
}, WINDOW_MS).unref();

/** POST /api/query — run one statement against a fresh in-memory sample DB */
queryRouter.post('/', async (req: Request, res: Response) => {
  if (rateLimited(req)) {
    res.status(429).json({ ok: false, error: 'Too many queries — wait a minute and try again.' });
    return;
  }
  const sql = (req.body as { sql?: unknown })?.sql;
  const result = await runQuery(sql);
  res.status(result.ok ? 200 : 400).json(result);
});