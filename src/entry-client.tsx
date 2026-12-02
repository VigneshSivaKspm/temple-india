import { StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { App } from "./App.tsx";
import type { PublicCatalogData } from "./lib/types.ts";
import "./index.css";

declare global {
  interface Window {
    __INITIAL_DATA__?: PublicCatalogData;
  }
}

const initialData = window.__INITIAL_DATA__;
if (!initialData) {
  throw new Error("Missing hydrated initial catalog data.");
}

hydrateRoot(
  document.getElementById("root")!,
  <StrictMode>
    <BrowserRouter>
      <App initialData={initialData} />
    </BrowserRouter>
  </StrictMode>
);
