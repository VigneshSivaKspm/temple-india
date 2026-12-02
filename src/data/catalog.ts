import type { PublicCatalogData } from "../lib/types.ts";
import {
  INITIAL_SITE_SETTINGS,
  SEED_DESTINATIONS,
  SEED_DRAFT_ASTROLOGERS,
  SEED_DRAFT_HOTELS,
  SEED_DRAFT_SERVICES,
  SEED_DRAFT_TOURS,
} from "./seed-data.ts";

/** Bump this when content in seed-data.ts changes (used for sitemap lastmod). */
export const CONTENT_UPDATED_AT = "2026-12-02T00:00:00.000Z";

/**
 * The site's content, compiled into the bundle. To add or edit destinations,
 * tours, hotels, astrologers or services, edit src/data/seed-data.ts and set
 * `status: "published"` on anything that should be visible.
 */
export const catalog: PublicCatalogData = {
  settings: {
    id: "default",
    ...INITIAL_SITE_SETTINGS,
    updatedAt: CONTENT_UPDATED_AT,
  },
  destinations: SEED_DESTINATIONS.filter((d) => d.status === "published")
    .map((d) => ({ ...d, id: `dest-${d.slug}`, updatedAt: CONTENT_UPDATED_AT }))
    .sort((a, b) => a.sortOrder - b.sortOrder),
  tours: SEED_DRAFT_TOURS.filter((t) => t.status === "published")
    .map((t) => ({ ...t, id: `tour-${t.slug}`, updatedAt: CONTENT_UPDATED_AT }))
    .sort((a, b) => Number(b.featuredOnHome) - Number(a.featuredOnHome)),
  astrologers: SEED_DRAFT_ASTROLOGERS.filter((a) => a.status === "published").map(
    (a) => ({ ...a, id: `astro-${a.slug}`, updatedAt: CONTENT_UPDATED_AT })
  ),
  services: SEED_DRAFT_SERVICES.filter((s) => s.status === "published").map((s) => ({
    ...s,
    id: `service-${s.slug}`,
    updatedAt: CONTENT_UPDATED_AT,
  })),
  hotels: SEED_DRAFT_HOTELS.filter((h) => h.status === "published")
    .map((h) => ({
      ...h,
      id: `hotel-${h.destinationSlug}-${h.slug}`,
      updatedAt: CONTENT_UPDATED_AT,
    }))
    .sort((a, b) => a.name.localeCompare(b.name)),
};
