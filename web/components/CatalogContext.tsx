'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { fetchCatalog } from '@/lib/api';
import type { Catalog } from '@/lib/types';
import { useLocale } from './LocaleContext';

interface CatalogState {
  catalog: Catalog | null;
  error: string | null;
}

const CatalogContext = createContext<CatalogState>({ catalog: null, error: null });

/**
 * Provides the lesson catalog to the whole app (header, sidebar, finder, home).
 * `initialCatalog` (server-rendered, Persian by default) seeds the state so
 * crawlers get the links without JS; any other locale is fetched client-side,
 * and the catalog is refetched whenever the locale changes.
 */
export function CatalogProvider({
  children,
  initialCatalog,
}: {
  children: ReactNode;
  initialCatalog?: Catalog;
}) {
  const { locale } = useLocale();
  const [state, setState] = useState<CatalogState>(
    initialCatalog ? { catalog: initialCatalog, error: null } : { catalog: null, error: null },
  );

  useEffect(() => {
    // The SSR seed is the default locale (fa); fetch for anything else.
    if (initialCatalog && locale === 'fa') return;
    let alive = true;
    fetchCatalog(locale)
      .then((catalog) => alive && setState({ catalog, error: null }))
      .catch((err: unknown) => alive && setState({ catalog: null, error: String(err) }));
    return () => {
      alive = false;
    };
  }, [initialCatalog, locale]);

  return <CatalogContext.Provider value={state}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogState {
  return useContext(CatalogContext);
}