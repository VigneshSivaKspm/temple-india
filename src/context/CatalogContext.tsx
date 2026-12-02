import React, { createContext, useContext } from "react";
import { catalog } from "../data/catalog.ts";
import type { PublicCatalogData } from "../lib/types.ts";

interface CatalogContextValue {
  catalog: PublicCatalogData;
}

const CatalogContext = createContext<CatalogContextValue>({ catalog });

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  return (
    <CatalogContext.Provider value={{ catalog }}>{children}</CatalogContext.Provider>
  );
}

export function useCatalog(): CatalogContextValue {
  return useContext(CatalogContext);
}
