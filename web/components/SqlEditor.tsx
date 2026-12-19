'use client';

import { useEffect, useState } from 'react';
import { Play, RotateCcw, Terminal } from 'lucide-react';
import { runQuery } from '@/lib/api';
import type { QueryResult } from '@/lib/types';

interface SqlEditorProps {
  initialQuery: string;
  tables: string[];
}

/**
 * Minimal "Try it" playground: runs one statement against the server's
 * in-memory sample database (POST /api/query) and shows the result table.
 */
export function SqlEditor({ initialQuery, tables }: SqlEditorProps) {
  const [sql, setSql] = useState(initialQuery);
  const [result, setResult] = useState<QueryResult | null>(null);
  const [busy, setBusy] = useState(false);

  // Re-seed the editor when the lesson changes.
  useEffect(() => {
    setSql(initialQuery);
    setResult(null);
  }, [initialQuery]);

  const run = async () => {
    if (busy || !sql.trim()) return;
    setBusy(true);
    try {
      setResult(await runQuery(sql));
    } catch (err) {
      setResult({ ok: false, error: String(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card tryit" id="try-it">
      <div className="tryit__head">
        <Terminal size={15} aria-hidden style={{ color: 'var(--accent-icon)' }} />
        Try it yourself
        <span className="hint">runs on a fresh sample database · Ctrl+Enter</span>
      </div>
      <div className="tryit__body">
        <textarea
          value={sql}
          onChange={(e) => setSql(e.target.value)}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
              e.preventDefault();
              void run();
            }
          }}
          spellCheck={false}
          aria-label="SQL query editor"
        />
        <div className="tryit__actions">
          <button type="button" className="btn btn--primary" onClick={() => void run()} disabled={busy} style={{ height: 34, fontSize: 13 }}>
            <Play size={14} aria-hidden />
            {busy ? 'Running…' : 'Run'}
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => {
              setSql(initialQuery);
              setResult(null);
            }}
            style={{ height: 34, fontSize: 13 }}
          >
            <RotateCcw size={13} aria-hidden />
            Reset
          </button>
          <span className="tryit__tables">
            {tables.map((t) => (
              <button key={t} type="button" onClick={() => setSql(`SELECT * FROM ${t} LIMIT 10;`)} title={`Run SELECT * FROM ${t}`}>
                {t}
              </button>
            ))}
          </span>
        </div>

        {result && !result.ok && (
          <div className="tryit__error" role="alert">
            {result.error}
          </div>
        )}

        {result?.ok && result.kind === 'write' && (
          <div className="tryit__meta">
            ✓ {result.changes} row{result.changes === 1 ? '' : 's'} affected
            {result.lastInsertRowid ? ` · last insert id ${result.lastInsertRowid}` : ''}
          </div>
        )}

        {result?.ok && result.kind === 'rows' && (
          <div className="tryit__result">
            {result.columns.length === 0 ? (
              <div className="tryit__meta">Query returned no rows.</div>
            ) : (
              <div className="result-table">
                <table>
                  <thead>
                    <tr>
                      {result.columns.map((c) => (
                        <th key={c}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {result.rows.map((row, ri) => (
                      <tr key={ri}>
                        {result.columns.map((c) => {
                          const v = row[c];
                          return (
                            <td key={c} className={v === null ? 'is-null' : undefined} style={v === null ? { color: 'var(--ink-faint)', fontStyle: 'italic' } : undefined}>
                              {v === null ? 'NULL' : String(v)}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="tryit__meta">
              {result.rows.length} row{result.rows.length === 1 ? '' : 's'}
              {result.truncated && ' · showing the first 500'}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}