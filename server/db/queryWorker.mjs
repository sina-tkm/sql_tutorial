/**
 * Query worker — runs ONE user statement against a fresh in-memory SQLite
 * database, then dies. Isolation (per-request DB), hard timeouts (the main
 * thread can terminate this thread) and crash containment all live here.
 *
 * Plain ESM JavaScript on purpose: Node worker threads do not inherit tsx's
 * TypeScript loader, so this file must be runnable by bare `node` in dev and
 * prod alike. It receives the seed SQL from the main thread (which can import
 * the TypeScript seed module) — see server/db/runner.ts.
 */
import { workerData, parentPort } from 'node:worker_threads';
import Database from 'better-sqlite3';

const MAX_ROWS = 500;
const ALLOWED_HEADS = new Set(['SELECT', 'WITH', 'INSERT', 'UPDATE', 'DELETE']);

function reply(payload) {
  parentPort.postMessage(payload);
}

function run() {
  const { sql, seedSQL } = workerData;
  const trimmed = String(sql ?? '').trim();
  if (!trimmed) throw Object.assign(new Error('Empty query.'), { code: 'EMPTY' });

  // Single statement: better-sqlite3's prepare() throws on multiple statements.
  const db = new Database(':memory:');
  try {
    db.exec(seedSQL);

    // Head check on comment-free text so `-- note` / `/* note */` prefixes work.
    const code = trimmed.replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '').trim();
    if (!code) throw Object.assign(new Error('Empty query.'), { code: 'EMPTY' });
    const head = code.split(/[\s(]/)[0].toUpperCase();
    if (!ALLOWED_HEADS.has(head)) {
      throw Object.assign(
        new Error(`Only SELECT, WITH, INSERT, UPDATE and DELETE are allowed in the playground (got "${head}").`),
        { code: 'FORBIDDEN' },
      );
    }

    const stmt = db.prepare(trimmed); // throws SyntaxError if >1 statement
    if (stmt.reader) {
      const rows = [];
      let columns = [];
      let truncated = false;
      for (const row of stmt.iterate()) {
        if (rows.length >= MAX_ROWS) {
          truncated = true;
          break;
        }
        if (rows.length === 0) columns = Object.keys(row);
        rows.push(row);
      }
      reply({ ok: true, kind: 'rows', columns, rows, truncated });
    } else {
      const info = stmt.run();
      reply({
        ok: true,
        kind: 'write',
        changes: Number(info.changes),
        lastInsertRowid: Number(info.lastInsertRowid),
      });
    }
  } finally {
    db.close();
  }
}

try {
  run();
} catch (err) {
  reply({ ok: false, error: err instanceof Error ? err.message : String(err), code: err?.code });
}