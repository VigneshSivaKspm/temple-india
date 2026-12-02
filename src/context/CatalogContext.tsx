import React, { createContext, useCallback, useContext, useState } from "react";
import type { PublicCatalogData } from "../lib/types.ts";

interface CatalogContextValue {
  catalog: PublicCatalogData;
  refreshCatalog: () => Promise<void>;
  isRefreshing: boolean;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

export function CatalogProvider({
  initialData,
  children,
}: {
  initialData: PublicCatalogData;
  children: React.ReactNode;
}) {
  const [catalog, setCatalog] = useState<PublicCatalogData>(initialData);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const refreshCatalog = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/public/catalog", {
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        const next = (await res.json()) as PublicCatalogData;
        setCatalog(next);
      }
    } catch {
      // Keep current catalog if transient network failure occurs
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  return (
    <CatalogContext.Provider value={{ catalog, refreshCatalog, isRefreshing }}>
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog(): CatalogContextValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error("useCatalog must be used inside CatalogProvider");
  }
  return ctx;
}
