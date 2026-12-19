'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { fetchCatalog } from '@/lib/api';
import type { Catalog } from '@/lib/types';

interface CatalogState {
  catalog: Catalog | null;
  error: string | null;
}

const CatalogContext = createContext<CatalogState>({ catalog: null, error: null });

/** Fetches the lesson catalog once for the whole app (header, sidebar, finder, home). */
export function CatalogProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CatalogState>({ catalog: null, error: null });

  useEffect(() => {
    let alive = true;
    fetchCatalog()
      .then((catalog) => alive && setState({ catalog, error: null }))
      .catch((err: unknown) => alive && setState({ catalog: null, error: String(err) }));
    return () => {
      alive = false;
    };
  }, []);

  return <CatalogContext.Provider value={state}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogState {
  return useContext(CatalogContext);
}