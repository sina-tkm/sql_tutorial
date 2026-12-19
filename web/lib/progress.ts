'use client';

/**
 * Course progress + "last opened" persistence (localStorage), mirroring the
 * reference site's os-course:progress / os-course:recent behavior.
 */

export interface ProgressState {
  done: string[]; // completed lesson ids
  last: { id: string; step: number } | null;
}

const KEY = 'sql-visualized:progress:v1';

const EMPTY: ProgressState = { done: [], last: null };

function read(): ProgressState {
  if (typeof window === 'undefined') return EMPTY;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      done: Array.isArray(parsed.done) ? parsed.done.filter((x) => typeof x === 'string') : [],
      last:
        parsed.last && typeof parsed.last.id === 'string'
          ? { id: parsed.last.id, step: Number(parsed.last.step) || 0 }
          : null,
    };
  } catch {
    return EMPTY;
  }
}

function write(state: ProgressState) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable — progress simply won't persist */
  }
}

export function getProgress(): ProgressState {
  return read();
}

export function markLessonDone(id: string): ProgressState {
  const state = read();
  if (!state.done.includes(id)) {
    state.done.push(id);
    write(state);
  }
  return state;
}

export function unmarkLessonDone(id: string): ProgressState {
  const state = read();
  state.done = state.done.filter((d) => d !== id);
  write(state);
  return state;
}

export function setLast(id: string, step: number): void {
  const state = read();
  state.last = { id, step };
  write(state);
}

/** Subscribe to progress changes within this tab (cross-tab sync via events). */
export function onProgressChange(cb: (state: ProgressState) => void): () => void {
  const handler = () => cb(read());
  window.addEventListener('storage', handler);
  window.addEventListener('sql-viz:progress', handler);
  return () => {
    window.removeEventListener('storage', handler);
    window.removeEventListener('sql-viz:progress', handler);
  };
}

export function notifyProgressChange() {
  window.dispatchEvent(new Event('sql-viz:progress'));
}