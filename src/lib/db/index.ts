import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { getEnv } from "../env.ts";
import {
  INITIAL_SITE_SETTINGS,
  SEED_DESTINATIONS,
  SEED_DRAFT_ASTROLOGERS,
  SEED_DRAFT_HOTELS,
  SEED_DRAFT_SERVICES,
  SEED_DRAFT_TOURS,
} from "./seed-data.ts";

let dbInstance: DatabaseSync | null = null;
let initialized = false;

export function getDb(): DatabaseSync {
  if (!dbInstance) {
    const { databasePath } = getEnv();
    const resolved = path.resolve(process.cwd(), databasePath);
    fs.mkdirSync(path.dirname(resolved), { recursive: true });
    dbInstance = new DatabaseSync(resolved);
    dbInstance.exec("PRAGMA journal_mode = WAL;");
    dbInstance.exec("PRAGMA foreign_keys = ON;");
  }

  if (!initialized) {
    initialized = true;
    initSchemaAndSeed(dbInstance);
  }

  return dbInstance;
}

function initSchemaAndSeed(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS site_settings (
      id TEXT PRIMARY KEY,
      site_name TEXT NOT NULL,
      site_domain TEXT NOT NULL,
      primary_phone TEXT NOT NULL,
      whatsapp_enabled INTEGER NOT NULL DEFAULT 0,
      whatsapp_number TEXT,
      contact_email TEXT,
      office_address TEXT,
      office_hours TEXT,
      map_embed_url TEXT,
      hero_headline TEXT NOT NULL,
      hero_subheadline TEXT NOT NULL,
      hero_image_url TEXT NOT NULL,
      logo_image_url TEXT NOT NULL,
      about_history_copy TEXT,
      about_team_copy TEXT,
      privacy_policy_copy TEXT,
      terms_copy TEXT,
      approved_testimonials_json TEXT NOT NULL DEFAULT '[]',
      approved_trust_stats_json TEXT NOT NULL DEFAULT '[]',
      approved_partners_json TEXT NOT NULL DEFAULT '[]',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS destinations (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      tamil_name TEXT,
      state_or_country TEXT NOT NULL,
      region_group TEXT NOT NULL,
      is_regional INTEGER NOT NULL DEFAULT 0,
      sub_areas_json TEXT NOT NULL DEFAULT '[]',
      aliases_json TEXT NOT NULL DEFAULT '[]',
      tagline TEXT NOT NULL,
      intro_summary TEXT NOT NULL,
      stay_guidance TEXT NOT NULL,
      nearby_destination_slugs_json TEXT NOT NULL DEFAULT '[]',
      approved_image_url TEXT,
      image_alt TEXT,
      architectural_motif TEXT NOT NULL DEFAULT 'gopuram',
      status TEXT NOT NULL DEFAULT 'published',
      featured_on_home INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 100,
      seo_title TEXT NOT NULL,
      seo_description TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS pilgrimage_tours (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      tamil_title TEXT,
      summary TEXT NOT NULL,
      destination_slugs_json TEXT NOT NULL DEFAULT '[]',
      departure_cities_json TEXT NOT NULL DEFAULT '[]',
      duration_label TEXT NOT NULL,
      duration_days INTEGER NOT NULL DEFAULT 1,
      transport_type TEXT NOT NULL,
      available_dates_json TEXT NOT NULL DEFAULT '[]',
      recurring_schedule TEXT,
      accommodation_details TEXT,
      meal_details TEXT,
      darshan_terms TEXT,
      itinerary_json TEXT NOT NULL DEFAULT '[]',
      inclusions_json TEXT NOT NULL DEFAULT '[]',
      exclusions_json TEXT NOT NULL DEFAULT '[]',
      starting_price_inr INTEGER,
      pricing_terms TEXT,
      cancellation_terms TEXT,
      gallery_images_json TEXT NOT NULL DEFAULT '[]',
      featured_on_home INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'draft',
      seo_title TEXT NOT NULL,
      seo_description TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS astrologers (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      display_name TEXT NOT NULL,
      tamil_name TEXT,
      biography TEXT NOT NULL,
      specialisations_json TEXT NOT NULL DEFAULT '[]',
      languages_json TEXT NOT NULL DEFAULT '[]',
      consultation_modes_json TEXT NOT NULL DEFAULT '[]',
      duration_label TEXT NOT NULL,
      fee_inr INTEGER,
      fee_notes TEXT,
      approved_credentials TEXT,
      approved_experience TEXT,
      requires_birth_details INTEGER NOT NULL DEFAULT 1,
      birth_details_purpose TEXT,
      approved_image_url TEXT,
      image_alt TEXT,
      status TEXT NOT NULL DEFAULT 'draft',
      seo_title TEXT NOT NULL,
      seo_description TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS homam_pooja_services (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      tamil_title TEXT,
      service_type TEXT NOT NULL,
      overview TEXT NOT NULL,
      customary_purpose TEXT NOT NULL,
      available_locations_json TEXT NOT NULL DEFAULT '[]',
      delivery_modes_json TEXT NOT NULL DEFAULT '[]',
      estimated_duration TEXT NOT NULL,
      preparation_guidance TEXT NOT NULL,
      materials_included_json TEXT NOT NULL DEFAULT '[]',
      price_inr INTEGER,
      pricing_notes TEXT,
      approved_image_url TEXT,
      image_alt TEXT,
      status TEXT NOT NULL DEFAULT 'draft',
      seo_title TEXT NOT NULL,
      seo_description TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS hotels (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      destination_slug TEXT NOT NULL REFERENCES destinations(slug) ON DELETE CASCADE,
      name TEXT NOT NULL,
      city_or_area TEXT,
      property_type TEXT NOT NULL,
      overview TEXT NOT NULL,
      room_types_json TEXT NOT NULL DEFAULT '[]',
      amenities_json TEXT NOT NULL DEFAULT '[]',
      check_in_time TEXT,
      check_out_time TEXT,
      distance_to_temple TEXT,
      verified_temple_name TEXT,
      map_url TEXT,
      starting_price_inr INTEGER,
      pricing_terms TEXT,
      approved_rating REAL,
      approved_images_json TEXT NOT NULL DEFAULT '[]',
      status TEXT NOT NULL DEFAULT 'draft',
      seo_title TEXT NOT NULL,
      seo_description TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS enquiries (
      id TEXT PRIMARY KEY,
      reference_code TEXT NOT NULL UNIQUE,
      enquiry_type TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT,
      target_slug TEXT,
      target_label TEXT,
      destination_slug TEXT,
      details_json TEXT NOT NULL DEFAULT '{}',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      delivery_status TEXT NOT NULL DEFAULT 'stored_pending_notification',
      dedup_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_enquiries_dedup ON enquiries(dedup_hash, created_at);
    CREATE INDEX IF NOT EXISTS idx_hotels_dest_status ON hotels(destination_slug, status);
    CREATE INDEX IF NOT EXISTS idx_destinations_status ON destinations(status, sort_order);
  `);

  const now = new Date().toISOString();

  // Seed singleton site settings if empty
  const settingsRow = db.prepare("SELECT id FROM site_settings WHERE id = 'default'").get();
  if (!settingsRow) {
    db.prepare(
      `INSERT INTO site_settings (
        id, site_name, site_domain, primary_phone, whatsapp_enabled, whatsapp_number,
        contact_email, office_address, office_hours, map_embed_url,
        hero_headline, hero_subheadline, hero_image_url, logo_image_url,
        about_history_copy, about_team_copy, privacy_policy_copy, terms_copy,
        approved_testimonials_json, approved_trust_stats_json, approved_partners_json,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      "default",
      INITIAL_SITE_SETTINGS.siteName,
      INITIAL_SITE_SETTINGS.siteDomain,
      INITIAL_SITE_SETTINGS.primaryPhone,
      INITIAL_SITE_SETTINGS.whatsappEnabled ? 1 : 0,
      INITIAL_SITE_SETTINGS.whatsappNumber,
      INITIAL_SITE_SETTINGS.contactEmail,
      INITIAL_SITE_SETTINGS.officeAddress,
      INITIAL_SITE_SETTINGS.officeHours,
      INITIAL_SITE_SETTINGS.mapEmbedUrl,
      INITIAL_SITE_SETTINGS.heroHeadline,
      INITIAL_SITE_SETTINGS.heroSubheadline,
      INITIAL_SITE_SETTINGS.heroImageUrl,
      INITIAL_SITE_SETTINGS.logoImageUrl,
      INITIAL_SITE_SETTINGS.aboutHistoryCopy,
      INITIAL_SITE_SETTINGS.aboutTeamCopy,
      INITIAL_SITE_SETTINGS.privacyPolicyCopy,
      INITIAL_SITE_SETTINGS.termsCopy,
      JSON.stringify(INITIAL_SITE_SETTINGS.approvedTestimonials),
      JSON.stringify(INITIAL_SITE_SETTINGS.approvedTrustStats),
      JSON.stringify(INITIAL_SITE_SETTINGS.approvedPartners),
      now
    );
  }

  // Seed all 27 public destinations idempotently
  const destCountRow = db.prepare("SELECT COUNT(*) as cnt FROM destinations").get() as
    | { cnt: number }
    | undefined;
  if (!destCountRow || Number(destCountRow.cnt) === 0) {
    const insertDest = db.prepare(`
      INSERT INTO destinations (
        id, slug, name, tamil_name, state_or_country, region_group, is_regional,
        sub_areas_json, aliases_json, tagline, intro_summary, stay_guidance,
        nearby_destination_slugs_json, approved_image_url, image_alt,
        architectural_motif, status, featured_on_home, sort_order,
        seo_title, seo_description, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const d of SEED_DESTINATIONS) {
      insertDest.run(
        `dest_${d.slug}`,
        d.slug,
        d.name,
        d.tamilName,
        d.stateOrCountry,
        d.regionGroup,
        d.isRegional ? 1 : 0,
        JSON.stringify(d.subAreas),
        JSON.stringify(d.aliases),
        d.tagline,
        d.introSummary,
        d.stayGuidance,
        JSON.stringify(d.nearbyDestinationSlugs),
        d.approvedImageUrl,
        d.imageAlt,
        d.architecturalMotif,
        d.status,
        d.featuredOnHome ? 1 : 0,
        d.sortOrder,
        d.seoTitle,
        d.seoDescription,
        now
      );
    }
  }

  // Seed sample draft tours if empty
  const tourCountRow = db.prepare("SELECT COUNT(*) as cnt FROM pilgrimage_tours").get() as
    | { cnt: number }
    | undefined;
  if (!tourCountRow || Number(tourCountRow.cnt) === 0) {
    const insertTour = db.prepare(`
      INSERT INTO pilgrimage_tours (
        id, slug, title, tamil_title, summary, destination_slugs_json, departure_cities_json,
        duration_label, duration_days, transport_type, available_dates_json, recurring_schedule,
        accommodation_details, meal_details, darshan_terms, itinerary_json,
        inclusions_json, exclusions_json, starting_price_inr, pricing_terms,
        cancellation_terms, gallery_images_json, featured_on_home, status,
        seo_title, seo_description, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const t of SEED_DRAFT_TOURS) {
      insertTour.run(
        crypto.randomUUID(),
        t.slug,
        t.title,
        t.tamilTitle,
        t.summary,
        JSON.stringify(t.destinationSlugs),
        JSON.stringify(t.departureCities),
        t.durationLabel,
        t.durationDays,
        t.transportType,
        JSON.stringify(t.availableDates),
        t.recurringSchedule,
        t.accommodationDetails,
        t.mealDetails,
        t.darshanTerms,
        JSON.stringify(t.itinerary),
        JSON.stringify(t.inclusions),
        JSON.stringify(t.exclusions),
        t.startingPriceInr,
        t.pricingTerms,
        t.cancellationTerms,
        JSON.stringify(t.galleryImages),
        t.featuredOnHome ? 1 : 0,
        t.status,
        t.seoTitle,
        t.seoDescription,
        now
      );
    }
  }

  // Seed sample draft astrologers if empty
  const astroCountRow = db.prepare("SELECT COUNT(*) as cnt FROM astrologers").get() as
    | { cnt: number }
    | undefined;
  if (!astroCountRow || Number(astroCountRow.cnt) === 0) {
    const insertAstro = db.prepare(`
      INSERT INTO astrologers (
        id, slug, display_name, tamil_name, biography, specialisations_json,
        languages_json, consultation_modes_json, duration_label, fee_inr, fee_notes,
        approved_credentials, approved_experience, requires_birth_details,
        birth_details_purpose, approved_image_url, image_alt, status,
        seo_title, seo_description, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const a of SEED_DRAFT_ASTROLOGERS) {
      insertAstro.run(
        crypto.randomUUID(),
        a.slug,
        a.displayName,
        a.tamilName,
        a.biography,
        JSON.stringify(a.specialisations),
        JSON.stringify(a.languages),
        JSON.stringify(a.consultationModes),
        a.durationLabel,
        a.feeInr,
        a.feeNotes,
        a.approvedCredentials,
        a.approvedExperience,
        a.requiresBirthDetails ? 1 : 0,
        a.birthDetailsPurpose,
        a.approvedImageUrl,
        a.imageAlt,
        a.status,
        a.seoTitle,
        a.seoDescription,
        now
      );
    }
  }

  // Seed sample draft Homam & Pooja services if empty
  const svcCountRow = db
    .prepare("SELECT COUNT(*) as cnt FROM homam_pooja_services")
    .get() as { cnt: number } | undefined;
  if (!svcCountRow || Number(svcCountRow.cnt) === 0) {
    const insertSvc = db.prepare(`
      INSERT INTO homam_pooja_services (
        id, slug, title, tamil_title, service_type, overview, customary_purpose,
        available_locations_json, delivery_modes_json, estimated_duration,
        preparation_guidance, materials_included_json, price_inr, pricing_notes,
        approved_image_url, image_alt, status, seo_title, seo_description, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const s of SEED_DRAFT_SERVICES) {
      insertSvc.run(
        crypto.randomUUID(),
        s.slug,
        s.title,
        s.tamilTitle,
        s.serviceType,
        s.overview,
        s.customaryPurpose,
        JSON.stringify(s.availableLocations),
        JSON.stringify(s.deliveryModes),
        s.estimatedDuration,
        s.preparationGuidance,
        JSON.stringify(s.materialsIncluded),
        s.priceInr,
        s.pricingNotes,
        s.approvedImageUrl,
        s.imageAlt,
        s.status,
        s.seoTitle,
        s.seoDescription,
        now
      );
    }
  }

  // Seed sample draft hotels if empty
  const hotelCountRow = db.prepare("SELECT COUNT(*) as cnt FROM hotels").get() as
    | { cnt: number }
    | undefined;
  if (!hotelCountRow || Number(hotelCountRow.cnt) === 0) {
    const insertHotel = db.prepare(`
      INSERT INTO hotels (
        id, slug, destination_slug, name, city_or_area, property_type, overview,
        room_types_json, amenities_json, check_in_time, check_out_time,
        distance_to_temple, verified_temple_name, map_url, starting_price_inr,
        pricing_terms, approved_rating, approved_images_json, status,
        seo_title, seo_description, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const h of SEED_DRAFT_HOTELS) {
      insertHotel.run(
        crypto.randomUUID(),
        h.slug,
        h.destinationSlug,
        h.name,
        h.cityOrArea,
        h.propertyType,
        h.overview,
        JSON.stringify(h.roomTypes),
        JSON.stringify(h.amenities),
        h.checkInTime,
        h.checkOutTime,
        h.distanceToTemple,
        h.verifiedTempleName,
        h.mapUrl,
        h.startingPriceInr,
        h.pricingTerms,
        h.approvedRating,
        JSON.stringify(h.approvedImages),
        h.status,
        h.seoTitle,
        h.seoDescription,
        now
      );
    }
  }
}
