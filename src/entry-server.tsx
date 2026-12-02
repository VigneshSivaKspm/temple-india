import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { App } from "./App.tsx";
import type { PublicCatalogData } from "./lib/types.ts";

export function render(url: string, initialData: PublicCatalogData): string {
  return renderToString(
    <StaticRouter location={url}>
      <App initialData={initialData} />
    </StaticRouter>
  );
}
