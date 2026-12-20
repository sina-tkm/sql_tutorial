import type { Catalog, Lesson, QueryResult } from './types';
import type { Locale } from './i18n';

async function getJSON<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error(`${url} → ${res.status}`);
  return (await res.json()) as T;
}

export function fetchCatalog(locale: Locale): Promise<Catalog> {
  return getJSON<Catalog>(`/api/lessons?locale=${locale}`);
}

export function fetchLesson(slug: string, locale: Locale): Promise<Lesson> {
  return getJSON<Lesson>(`/api/lessons/${encodeURIComponent(slug)}?locale=${locale}`);
}

export async function runQuery(sql: string): Promise<QueryResult> {
  const res = await fetch('/api/query', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ sql }),
  });
  return (await res.json()) as QueryResult;
}