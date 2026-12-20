'use client';

import { useEffect, useState } from 'react';
import { Play, RotateCcw, Terminal } from 'lucide-react';
import { runQuery } from '@/lib/api';
import type { QueryResult } from '@/lib/types';
import { useLocale } from './LocaleContext';

interface SqlEditorProps {
  initialQuery: string;
  tables: string[];
}

/**
 * Minimal "Try it" playground: runs one statement against the server's
 * in-memory sample database (POST /api/query) and shows the result table.
 */
export function SqlEditor({ initialQuery, tables }: SqlEditorProps) {
  const { t } = useLocale();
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
        {t('tryit.title')}
        <span className="hint">{t('tryit.hint')}</span>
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
          aria-label={t('tryit.editorAria')}
        />
        <div className="tryit__actions">
          <button type="button" className="btn btn--primary" onClick={() => void run()} disabled={busy} style={{ height: 34, fontSize: 13 }}>
            <Play size={14} aria-hidden />
            {busy ? t('tryit.running') : t('tryit.run')}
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
            {t('tryit.reset')}
          </button>
          <span className="tryit__tables">
            {tables.map((table) => (
              <button key={table} type="button" onClick={() => setSql(`SELECT * FROM ${table} LIMIT 10;`)} title={t('tryit.runTableTitle', { t: table })}>
                {table}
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
            ✓ {t('tryit.rowsAffected', { n: result.changes, count: result.changes === 1 ? '' : 's' })}
            {result.lastInsertRowid ? t('tryit.lastInsert', { id: result.lastInsertRowid }) : ''}
          </div>
        )}

        {result?.ok && result.kind === 'rows' && (
          <div className="tryit__result">
            {result.columns.length === 0 ? (
              <div className="tryit__meta">{t('tryit.noRows')}</div>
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
              {t('tryit.rowCount', { n: result.rows.length, count: result.rows.length === 1 ? '' : 's' })}
              {result.truncated && t('tryit.truncated')}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}