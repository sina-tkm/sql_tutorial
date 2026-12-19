import type { ReactNode } from 'react';

/**
 * Minimal SQL syntax highlighter: comments, strings, numbers, keywords,
 * function names and operators — enough to make lesson queries readable.
 */

const KEYWORDS = new Set([
  'SELECT', 'FROM', 'WHERE', 'GROUP', 'BY', 'ORDER', 'LIMIT', 'OFFSET',
  'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE', 'TABLE',
  'ALTER', 'DROP', 'INDEX', 'JOIN', 'INNER', 'LEFT', 'RIGHT', 'FULL',
  'OUTER', 'CROSS', 'NATURAL', 'ON', 'AS', 'AND', 'OR', 'NOT', 'NULL',
  'IS', 'IN', 'BETWEEN', 'LIKE', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END',
  'DISTINCT', 'UNION', 'INTERSECT', 'EXCEPT', 'ALL', 'HAVING', 'WITH',
  'BEGIN', 'COMMIT', 'ROLLBACK', 'TRANSACTION', 'PRIMARY', 'KEY',
  'FOREIGN', 'REFERENCES', 'CONSTRAINT', 'UNIQUE', 'CHECK', 'DEFAULT',
  'ASC', 'DESC', 'RECURSIVE', 'IF', 'EXISTS', 'RETURNING', 'AUTOINCREMENT',
  'INTEGER', 'TEXT', 'REAL', 'BLOB', 'NUMERIC', 'VARCHAR',
]);

const FUNCTIONS = new Set([
  'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'ROW_NUMBER', 'RANK', 'DENSE_RANK',
  'DATE', 'NOW', 'COALESCE', 'ROUND', 'LENGTH', 'UPPER', 'LOWER',
]);

const TOKEN_RE =
  /(--[^\n]*|\/\*[\s\S]*?\*\/)|('(?:[^']|'')*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)|(<>=|<>|<=|>=|=|<|>|\|\|)/g;

export function highlightSql(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let key = 0;
  for (const m of code.matchAll(TOKEN_RE)) {
    const idx = m.index ?? 0;
    if (idx > last) out.push(code.slice(last, idx));
    const [full, comment, str, num, word, op] = m;
    if (comment) {
      out.push(<span key={key++} className="tok-com">{full}</span>);
    } else if (str) {
      out.push(<span key={key++} className="tok-str">{full}</span>);
    } else if (num) {
      out.push(<span key={key++} className="tok-num">{full}</span>);
    } else if (word) {
      const up = word.toUpperCase();
      if (KEYWORDS.has(up)) {
        out.push(<span key={key++} className="tok-kw">{full}</span>);
      } else if (FUNCTIONS.has(up)) {
        out.push(<span key={key++} className="tok-fn">{full}</span>);
      } else {
        out.push(full);
      }
    } else if (op) {
      out.push(<span key={key++} className="tok-op">{full}</span>);
    }
    last = idx + full.length;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}

/** Dark code block with highlighted SQL. */
export function SqlCode({ code, className }: { code: string; className?: string }) {
  return (
    <pre className={className ?? 'blk-code'}>
      <code>{highlightSql(code)}</code>
    </pre>
  );
}