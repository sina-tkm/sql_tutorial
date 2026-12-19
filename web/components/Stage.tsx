'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, Table2 } from 'lucide-react';
import type { Stage as StageData, TableSnap } from '@/lib/types';

/** Palette for GROUP BY / window-partition group colors. */
const GROUP_COLORS = ['#cf7b57', '#5b8c5a', '#4a7ba6', '#b08135', '#8a5fa8', '#a85f5f', '#5f8a84', '#9a7f4f'];

/**
 * Stable animation keys for a table's rows: the first column value when it is
 * unique (ids survive filtering/sorting steps), a content hash otherwise.
 */
function keysOf(table: TableSnap): string[] {
  const first = table.rows.map((r) => r[0]);
  const unique = new Set(first.map(String)).size === first.length;
  return table.rows.map((r, i) =>
    unique && r[0] !== null && r[0] !== undefined ? `v${r[0]}` : `j${JSON.stringify(r)}#${i}`,
  );
}

interface LinkGeo {
  d: string;
  label?: string;
  lx: number;
  ly: number;
  dashed?: boolean;
}

interface StageProps {
  stage: StageData;
  /** bump to re-trigger the step's entrance animation (replay) */
  replayNonce?: number;
}

export function Stage({ stage, replayNonce = 0 }: StageProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [linkGeo, setLinkGeo] = useState<LinkGeo[] | null>(null);

  const measure = useCallback(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    if (!stage.links?.length) {
      setLinkGeo(null);
      return;
    }
    const wrapRect = wrap.getBoundingClientRect();
    const geo: LinkGeo[] = [];
    for (const link of stage.links) {
      const fromTable = stage.tables[link.from[0]];
      const toTable = stage.tables[link.to[0]];
      if (!fromTable || !toTable) continue;
      const fromKey = `${link.from[0]}:${keysOf(fromTable)[link.from[1]]}`;
      const toKey = `${link.to[0]}:${keysOf(toTable)[link.to[1]]}`;
      const fromEl = wrap.querySelector<HTMLTableRowElement>(`tr[data-rowkey="${CSS.escape(fromKey)}"]`);
      const toEl = wrap.querySelector<HTMLTableRowElement>(`tr[data-rowkey="${CSS.escape(toKey)}"]`);
      if (!fromEl || !toEl) continue;

      // Prefer the join-key cell so lines point at the matching columns.
      const fromCol = link.fromCol ?? fromTable.keyCols?.[0] ?? 0;
      const toCol = link.toCol ?? toTable.keyCols?.[0] ?? 0;
      const fromCell = fromEl.children[fromCol] as HTMLElement | undefined;
      const toCell = toEl.children[toCol] as HTMLElement | undefined;
      const fr = (fromCell ?? fromEl).getBoundingClientRect();
      const tr = (toCell ?? toEl).getBoundingClientRect();
      const rowFr = fromEl.getBoundingClientRect();
      const rowTr = toEl.getBoundingClientRect();
      const fcy = fr.top + fr.height / 2;
      const tcy = tr.top + tr.height / 2;
      // Table orientation comes from the TABLES, not the rows: two tables are
      // side by side when their horizontal extents are disjoint — regardless of
      // how far apart the matched rows sit vertically (many-to-one joins).
      const fRow0 = wrap.querySelector<HTMLTableRowElement>(
        `tr[data-rowkey="${CSS.escape(`${link.from[0]}:${keysOf(fromTable)[0]}`)}"]`,
      );
      const tRow0 = wrap.querySelector<HTMLTableRowElement>(
        `tr[data-rowkey="${CSS.escape(`${link.to[0]}:${keysOf(toTable)[0]}`)}"]`,
      );
      const f0 = fRow0?.getBoundingClientRect();
      const t0 = tRow0?.getBoundingClientRect();
      const sideBySide = !!f0 && !!t0 && (f0.right <= t0.left + 2 || t0.right <= f0.left + 2);

      let d: string;
      let lx: number;
      let ly: number;
      if (sideBySide) {
        // Span only the gap between the tables; the highlighted key columns
        // show which fields matched.
        const fromOnLeft = rowFr.left + rowFr.width / 2 <= rowTr.left + rowTr.width / 2;
        const x1 = (fromOnLeft ? rowFr.right : rowFr.left) - wrapRect.left;
        const x2 = (fromOnLeft ? rowTr.left : rowTr.right) - wrapRect.left;
        const y1 = fcy - wrapRect.top;
        const y2 = tcy - wrapRect.top;
        const mx = (x1 + x2) / 2;
        d = `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
        lx = (x1 + x2) / 2;
        ly = (y1 + y2) / 2;
      } else {
        // Stacked tables: drop from the key cell down/up to the other row.
        const fromOnTop = rowFr.top <= rowTr.top;
        const x1 = fr.left + fr.width / 2 - wrapRect.left;
        const x2 = tr.left + tr.width / 2 - wrapRect.left;
        const y1 = (fromOnTop ? rowFr.bottom : rowFr.top) - wrapRect.top;
        const y2 = (fromOnTop ? rowTr.top : rowTr.bottom) - wrapRect.top;
        const my = (y1 + y2) / 2;
        d = `M ${x1} ${y1} C ${x1} ${my}, ${x2} ${my}, ${x2} ${y2}`;
        lx = (x1 + x2) / 2;
        ly = (y1 + y2) / 2;
      }
      geo.push({ d, lx, ly, dashed: link.dashed, label: link.label });
    }
    setLinkGeo(geo);
  }, [stage]);

  // Measure immediately, then repeatedly while entrance/layout animations run,
  // and once more well after everything has settled; track container resizes too.
  useLayoutEffect(() => {
    measure();
    const timers = [150, 450, 750, 1100].map((ms) => window.setTimeout(measure, ms));
    const ro = new ResizeObserver(() => measure());
    if (wrapRef.current) ro.observe(wrapRef.current);
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      ro.disconnect();
    };
  }, [measure, replayNonce]);

  // Re-measure when webfonts settle (row heights can shift slightly).
  useEffect(() => {
    document.fonts?.ready.then(() => measure()).catch(() => undefined);
  }, [measure]);

  return (
    <div className="stage-wrap">
      <div className="stage">
        <div className="stage__tables" ref={wrapRef}>
          <AnimatePresence initial={false}>
            {stage.tables.map((t, ti) => (
              <motion.div
                key={`${t.name}#${ti}#${replayNonce}`}
                className="tbl-slot"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: 'easeOut' }}
              >
                <TableCard table={t} tableIdx={ti} />
              </motion.div>
            ))}
          </AnimatePresence>

          {linkGeo && linkGeo.length > 0 && (
            <svg className="stage__links" aria-hidden>
              {linkGeo.map((g, i) => (
                <g key={i}>
                  <path d={g.d} className={g.dashed ? 'is-dashed' : undefined} />
                  {g.label && (
                    <text x={g.lx} y={g.ly - 5} textAnchor="middle">
                      {g.label}
                    </text>
                  )}
                </g>
              ))}
            </svg>
          )}
        </div>
        {stage.note && <div className="stage__note">{stage.note}</div>}
      </div>
    </div>
  );
}

interface TableCardProps {
  table: TableSnap;
  tableIdx: number;
}

function TableCard({ table, tableIdx }: TableCardProps) {
  const keys = keysOf(table);
  return (
    <div className={`tbl${table.result ? ' tbl--result' : ''}`}>
      <div className="tbl__head">
        {table.result ? <Sparkles size={13} aria-hidden /> : <Table2 size={13} aria-hidden />}
        <span>{table.name}</span>
        {table.result && <span className="tbl__badge">result</span>}
      </div>
      <div className="tbl__grid">
        <table>
          <thead>
            <tr>
              {table.columns.map((c, ci) => (
                <th key={`${c}-${ci}`} className={table.keyCols?.includes(ci) ? 'is-key' : undefined}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <AnimatePresence initial={false}>
              {table.rows.map((row, ri) => {
                const state = table.states?.[ri] ?? 'normal';
                const key = keys[ri];
                const groupId = table.groups?.[ri];
                return (
                  <motion.tr
                    key={key}
                    layout
                    data-rowkey={`${tableIdx}:${key}`}
                    className={`row is-${state}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: state === 'dim' ? 0.3 : 1, y: 0 }}
                    exit={{ opacity: 0, transition: { duration: 0.28 } }}
                    transition={{ duration: 0.3, delay: Math.min(ri * 0.03, 0.3) }}
                  >
                    {row.map((cell, ci) => {
                      const cls = [
                        table.keyCols?.includes(ci) ? 'is-key' : '',
                        cell === null ? 'is-null' : '',
                        ci === 0 && groupId !== undefined ? 'group-cell' : '',
                      ]
                        .filter(Boolean)
                        .join(' ');
                      return (
                        <td
                          key={ci}
                          className={cls || undefined}
                          style={
                            ci === 0 && groupId !== undefined
                              ? ({ '--group-color': GROUP_COLORS[groupId % GROUP_COLORS.length] } as React.CSSProperties)
                              : undefined
                          }
                        >
                          {cell === null ? 'NULL' : String(cell)}
                        </td>
                      );
                    })}
                  </motion.tr>
                );
              })}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
      {table.caption && <div className="tbl__caption">{table.caption}</div>}
    </div>
  );
}