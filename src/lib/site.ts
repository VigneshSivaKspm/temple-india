export const DEFAULT_SITE_URL = "https://www.templeindia.in";

/** Public site URL (canonical links, sitemap). Override with VITE_SITE_URL. */
export const SITE_URL = (
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_SITE_URL) ||
  DEFAULT_SITE_URL
).replace(/\/+$/, "");
