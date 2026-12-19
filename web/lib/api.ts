import type { Catalog, Lesson, QueryResult } from './types';

async function getJSON<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error(`${url} → ${res.status}`);
  return (await res.json()) as T;
}

export function fetchCatalog(): Promise<Catalog> {
  return getJSON<Catalog>('/api/lessons');
}

export function fetchLesson(slug: string): Promise<Lesson> {
  return getJSON<Lesson>(`/api/lessons/${encodeURIComponent(slug)}`);
}

export async function runQuery(sql: string): Promise<QueryResult> {
  const res = await fetch('/api/query', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ sql }),
  });
  return (await res.json()) as QueryResult;
}