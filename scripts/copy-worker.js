/**
 * Copies the plain-JS query worker into the compiled server output.
 * tsc only emits .js from .ts, and the worker must stay runnable by bare
 * node (worker threads do not inherit tsx's TypeScript loader) — see
 * server/db/queryWorker.mjs for why it is not TypeScript.
 */
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const src = path.join(root, 'server', 'db', 'queryWorker.mjs');
const destDir = path.join(root, 'server', 'dist', 'db');
const dest = path.join(destDir, 'queryWorker.mjs');

fs.mkdirSync(destDir, { recursive: true });
fs.copyFileSync(src, dest);
console.log(`copied queryWorker.mjs → ${path.relative(root, dest)}`);