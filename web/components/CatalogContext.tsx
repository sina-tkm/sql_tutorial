'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { fetchCatalog } from '@/lib/api';
import type { Catalog } from '@/lib/types';

interface CatalogState {
  catalog: Catalog | null;
  error: string | null;
}

const CatalogContext = createContext<CatalogState>({ catalog: null, error: null });

/**
 * Provides the lesson catalog to the whole app (header, sidebar, finder, home).
 * `initialCatalog` (server-rendered) seeds the state so crawlers get the links
 * without JS; without it the catalog is fetched client-side.
 */
export function CatalogProvider({
  children,
  initialCatalog,
}: {
  children: ReactNode;
  initialCatalog?: Catalog;
}) {
  const [state, setState] = useState<CatalogState>(
    initialCatalog ? { catalog: initialCatalog, error: null } : { catalog: null, error: null },
  );

  useEffect(() => {
    if (initialCatalog) return;
    let alive = true;
    fetchCatalog()
      .then((catalog) => alive && setState({ catalog, error: null }))
      .catch((err: unknown) => alive && setState({ catalog: null, error: String(err) }));
    return () => {
      alive = false;
    };
  }, [initialCatalog]);

  return <CatalogContext.Provider value={state}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogState {
  return useContext(CatalogContext);
}