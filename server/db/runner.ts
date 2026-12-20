/**
 * Safe query runner for the playground.
 *
 * Every request gets a brand-new in-memory SQLite database (seeded from the
 * sample dataset), executed inside a worker thread that is terminated if the
 * query exceeds QUERY_TIMEOUT_MS. Validation happens twice: cheap checks here,
 * the authoritative allow-list inside the worker.
 */
import { Worker } from 'node:worker_threads';
import fs from 'node:fs';
import path from 'node:path';
import { fullSeedSQL } from '../lessons/seed';

const QUERY_TIMEOUT_MS = Number(process.env.QUERY_TIMEOUT_MS ?? 2500);

/** Locate queryWorker.mjs from either src (dev/tsx) or dist (prod). */
function findWorker(): string {
  const candidates = [
    path.join(__dirname, 'queryWorker.mjs'),
    path.join(__dirname, '..', '..', 'db', 'queryWorker.mjs'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error(`queryWorker.mjs not found (looked in: ${candidates.join(', ')})`);
}

const WORKER_PATH = findWorker();
const SEED_SQL = fullSeedSQL();

export interface QuerySuccess {
  ok: true;
  kind: 'rows';
  columns: string[];
  rows: Record<string, unknown>[];
  truncated: boolean;
}
export interface WriteSuccess {
  ok: true;
  kind: 'write';
  changes: number;
  lastInsertRowid: number;
}
export interface QueryFailure {
  ok: false;
  error: string;
}
export type QueryResult = QuerySuccess | WriteSuccess | QueryFailure;

const BLOCKED = /\b(ATTACH|DETACH|PRAGMA|VACUUM|REINDEX|LOAD_EXTENSION|READFILE|WRITEFILE|CREATEINDEX)\b/i;

/**
 * Split SQL on semicolons that are outside string literals and comments, so
 * `SELECT ';'` is not mistaken for two statements. The authoritative
 * multi-statement guard remains better-sqlite3's prepare().
 */
function splitStatements(sql: string): string[] {
  const parts: string[] = [];
  let start = 0;
  let inString = false;
  let inLineComment = false;
  let inBlockComment = false;
  for (let i = 0; i < sql.length; i += 1) {
    const c = sql[i];
    const next = sql[i + 1];
    if (inLineComment) {
      if (c === '\n') inLineComment = false;
    } else if (inBlockComment) {
      if (c === '*' && next === '/') {
        inBlockComment = false;
        i += 1;
      }
    } else if (inString) {
      if (c === "'") {
        if (next === "'") i += 1; // '' escape inside a string literal
        else inString = false;
      }
    } else if (c === "'") {
      inString = true;
    } else if (c === '-' && next === '-') {
      inLineComment = true;
      i += 1;
    } else if (c === '/' && next === '*') {
      inBlockComment = true;
      i += 1;
    } else if (c === ';') {
      parts.push(sql.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(sql.slice(start));
  return parts;
}

export function validateSql(sql: unknown): string | null {
  if (typeof sql !== 'string') return 'Query must be a string.';
  const trimmed = sql.trim();
  if (!trimmed) return 'Query is empty.';
  if (trimmed.length > 4000) return 'Query is too long (max 4000 characters).';
  // Reject multiple statements: semicolons outside strings/comments.
  const withoutComments = trimmed.replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
  const parts = splitStatements(trimmed).map((p) => p.trim()).filter(Boolean);
  if (parts.length > 1) return 'Only a single statement per request is allowed.';
  if (BLOCKED.test(withoutComments)) return 'ATTACH / PRAGMA / file-access statements are not allowed.';
  return null;
}

export function runQuery(sql: unknown): Promise<QueryResult> {
  const invalid = validateSql(sql);
  if (invalid) return Promise.resolve({ ok: false, error: invalid });

  return new Promise((resolve) => {
    let settled = false;
    const finish = (result: QueryResult) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(result);
    };

    const worker = new Worker(WORKER_PATH, { workerData: { sql, seedSQL: SEED_SQL } });
    const timer = setTimeout(() => {
      void worker.terminate();
      finish({ ok: false, error: `Query timed out after ${QUERY_TIMEOUT_MS} ms.` });
    }, QUERY_TIMEOUT_MS);

    worker.on('message', (msg: QueryResult) => finish(msg));
    worker.on('error', (err: Error) => finish({ ok: false, error: `Query runner error: ${err.message}` }));
    worker.on('exit', (code) => {
      if (code !== 0 && !settled) finish({ ok: false, error: `Query runner exited unexpectedly (code ${code}).` });
    });
  });
}