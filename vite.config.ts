import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { catalog } from "./src/data/catalog.ts";
import { generateRobotsTxt, generateSitemapXml } from "./src/lib/seo.ts";
import { DEFAULT_SITE_URL } from "./src/lib/site.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** Emits sitemap.xml and robots.txt into the build output. */
function seoFiles(): Plugin {
  const siteUrl = (process.env.VITE_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, "");
  return {
    name: "seo-files",
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: generateSitemapXml(catalog, siteUrl),
      });
      this.emitFile({
        type: "asset",
        fileName: "robots.txt",
        source: generateRobotsTxt(siteUrl),
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), seoFiles()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
