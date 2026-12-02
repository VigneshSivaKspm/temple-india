import crypto from "node:crypto";
import { getDb } from "../db/index.ts";
import type {
  ArchitecturalMotif,
  Astrologer,
  Destination,
  EnquiryRecord,
  EnquiryStatus,
  EnquiryType,
  HomamPoojaService,
  HomamServiceType,
  Hotel,
  PilgrimageTour,
  PublicCatalogData,
  PublishStatus,
  RegionGroup,
  SiteSettings,
} from "../types.ts";

function safeParseJson<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== "string" || !raw.trim()) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function mapSiteSettings(row: Record<string, unknown>): SiteSettings {
  return {
    id: String(row.id),
    siteName: String(row.site_name),
    siteDomain: String(row.site_domain),
    primaryPhone: String(row.primary_phone),
    whatsappEnabled: Boolean(row.whatsapp_enabled),
    whatsappNumber: row.whatsapp_number ? String(row.whatsapp_number) : null,
    contactEmail: row.contact_email ? String(row.contact_email) : null,
    officeAddress: row.office_address ? String(row.office_address) : null,
    officeHours: row.office_hours ? String(row.office_hours) : null,
    mapEmbedUrl: row.map_embed_url ? String(row.map_embed_url) : null,
    heroHeadline: String(row.hero_headline),
    heroSubheadline: String(row.hero_subheadline),
    heroImageUrl: String(row.hero_image_url),
    logoImageUrl: String(row.logo_image_url),
    aboutHistoryCopy: row.about_history_copy ? String(row.about_history_copy) : null,
    aboutTeamCopy: row.about_team_copy ? String(row.about_team_copy) : null,
    privacyPolicyCopy: row.privacy_policy_copy ? String(row.privacy_policy_copy) : null,
    termsCopy: row.terms_copy ? String(row.terms_copy) : null,
    approvedTestimonials: safeParseJson(row.approved_testimonials_json, []),
    approvedTrustStats: safeParseJson(row.approved_trust_stats_json, []),
    approvedPartners: safeParseJson(row.approved_partners_json, []),
    updatedAt: String(row.updated_at),
  };
}

function mapDestination(row: Record<string, unknown>): Destination {
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    tamilName: row.tamil_name ? String(row.tamil_name) : null,
    stateOrCountry: String(row.state_or_country),
    regionGroup: String(row.region_group) as RegionGroup,
    isRegional: Boolean(row.is_regional),
    subAreas: safeParseJson(row.sub_areas_json, []),
    aliases: safeParseJson(row.aliases_json, []),
    tagline: String(row.tagline),
    introSummary: String(row.intro_summary),
    stayGuidance: String(row.stay_guidance),
    nearbyDestinationSlugs: safeParseJson(row.nearby_destination_slugs_json, []),
    approvedImageUrl: row.approved_image_url ? String(row.approved_image_url) : null,
    imageAlt: row.image_alt ? String(row.image_alt) : null,
    architecturalMotif: String(row.architectural_motif || "gopuram") as ArchitecturalMotif,
    status: String(row.status) as PublishStatus,
    featuredOnHome: Boolean(row.featured_on_home),
    sortOrder: Number(row.sort_order ?? 100),
    seoTitle: String(row.seo_title),
    seoDescription: String(row.seo_description),
    updatedAt: String(row.updated_at),
  };
}

function mapTour(row: Record<string, unknown>): PilgrimageTour {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    tamilTitle: row.tamil_title ? String(row.tamil_title) : null,
    summary: String(row.summary),
    destinationSlugs: safeParseJson(row.destination_slugs_json, []),
    departureCities: safeParseJson(row.departure_cities_json, []),
    durationLabel: String(row.duration_label),
    durationDays: Number(row.duration_days ?? 1),
    transportType: String(row.transport_type),
    availableDates: safeParseJson(row.available_dates_json, []),
    recurringSchedule: row.recurring_schedule ? String(row.recurring_schedule) : null,
    accommodationDetails: row.accommodation_details
      ? String(row.accommodation_details)
      : null,
    mealDetails: row.meal_details ? String(row.meal_details) : null,
    darshanTerms: row.darshan_terms ? String(row.darshan_terms) : null,
    itinerary: safeParseJson(row.itinerary_json, []),
    inclusions: safeParseJson(row.inclusions_json, []),
    exclusions: safeParseJson(row.exclusions_json, []),
    startingPriceInr:
      row.starting_price_inr !== null && row.starting_price_inr !== undefined
        ? Number(row.starting_price_inr)
        : null,
    pricingTerms: row.pricing_terms ? String(row.pricing_terms) : null,
    cancellationTerms: row.cancellation_terms ? String(row.cancellation_terms) : null,
    galleryImages: safeParseJson(row.gallery_images_json, []),
    featuredOnHome: Boolean(row.featured_on_home),
    status: String(row.status) as PublishStatus,
    seoTitle: String(row.seo_title),
    seoDescription: String(row.seo_description),
    updatedAt: String(row.updated_at),
  };
}

function mapAstrologer(row: Record<string, unknown>): Astrologer {
  return {
    id: String(row.id),
    slug: String(row.slug),
    displayName: String(row.display_name),
    tamilName: row.tamil_name ? String(row.tamil_name) : null,
    biography: String(row.biography),
    specialisations: safeParseJson(row.specialisations_json, []),
    languages: safeParseJson(row.languages_json, []),
    consultationModes: safeParseJson(row.consultation_modes_json, []),
    durationLabel: String(row.duration_label),
    feeInr:
      row.fee_inr !== null && row.fee_inr !== undefined ? Number(row.fee_inr) : null,
    feeNotes: row.fee_notes ? String(row.fee_notes) : null,
    approvedCredentials: row.approved_credentials
      ? String(row.approved_credentials)
      : null,
    approvedExperience: row.approved_experience
      ? String(row.approved_experience)
      : null,
    requiresBirthDetails: Boolean(row.requires_birth_details),
    birthDetailsPurpose: row.birth_details_purpose
      ? String(row.birth_details_purpose)
      : null,
    approvedImageUrl: row.approved_image_url ? String(row.approved_image_url) : null,
    imageAlt: row.image_alt ? String(row.image_alt) : null,
    status: String(row.status) as PublishStatus,
    seoTitle: String(row.seo_title),
    seoDescription: String(row.seo_description),
    updatedAt: String(row.updated_at),
  };
}

function mapService(row: Record<string, unknown>): HomamPoojaService {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    tamilTitle: row.tamil_title ? String(row.tamil_title) : null,
    serviceType: String(row.service_type) as HomamServiceType,
    overview: String(row.overview),
    customaryPurpose: String(row.customary_purpose),
    availableLocations: safeParseJson(row.available_locations_json, []),
    deliveryModes: safeParseJson(row.delivery_modes_json, []),
    estimatedDuration: String(row.estimated_duration),
    preparationGuidance: String(row.preparation_guidance),
    materialsIncluded: safeParseJson(row.materials_included_json, []),
    priceInr:
      row.price_inr !== null && row.price_inr !== undefined
        ? Number(row.price_inr)
        : null,
    pricingNotes: row.pricing_notes ? String(row.pricing_notes) : null,
    approvedImageUrl: row.approved_image_url ? String(row.approved_image_url) : null,
    imageAlt: row.image_alt ? String(row.image_alt) : null,
    status: String(row.status) as PublishStatus,
    seoTitle: String(row.seo_title),
    seoDescription: String(row.seo_description),
    updatedAt: String(row.updated_at),
  };
}

function mapHotel(row: Record<string, unknown>): Hotel {
  return {
    id: String(row.id),
    slug: String(row.slug),
    destinationSlug: String(row.destination_slug),
    name: String(row.name),
    cityOrArea: row.city_or_area ? String(row.city_or_area) : null,
    propertyType: String(row.property_type),
    overview: String(row.overview),
    roomTypes: safeParseJson(row.room_types_json, []),
    amenities: safeParseJson(row.amenities_json, []),
    checkInTime: row.check_in_time ? String(row.check_in_time) : null,
    checkOutTime: row.check_out_time ? String(row.check_out_time) : null,
    distanceToTemple: row.distance_to_temple ? String(row.distance_to_temple) : null,
    verifiedTempleName: row.verified_temple_name ? String(row.verified_temple_name) : null,
    mapUrl: row.map_url ? String(row.map_url) : null,
    startingPriceInr:
      row.starting_price_inr !== null && row.starting_price_inr !== undefined
        ? Number(row.starting_price_inr)
        : null,
    pricingTerms: row.pricing_terms ? String(row.pricing_terms) : null,
    approvedRating:
      row.approved_rating !== null && row.approved_rating !== undefined
        ? Number(row.approved_rating)
        : null,
    approvedImages: safeParseJson(row.approved_images_json, []),
    status: String(row.status) as PublishStatus,
    seoTitle: String(row.seo_title),
    seoDescription: String(row.seo_description),
    updatedAt: String(row.updated_at),
  };
}

function mapEnquiry(row: Record<string, unknown>): EnquiryRecord {
  return {
    id: String(row.id),
    referenceCode: String(row.reference_code),
    enquiryType: String(row.enquiry_type) as EnquiryType,
    name: String(row.name),
    phone: String(row.phone),
    email: row.email ? String(row.email) : null,
    targetSlug: row.target_slug ? String(row.target_slug) : null,
    targetLabel: row.target_label ? String(row.target_label) : null,
    destinationSlug: row.destination_slug ? String(row.destination_slug) : null,
    details: safeParseJson(row.details_json, {}),
    message: String(row.message),
    status: String(row.status) as EnquiryStatus,
    deliveryStatus: String(row.delivery_status) as EnquiryRecord["deliveryStatus"],
    dedupHash: String(row.dedup_hash),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function getSiteSettings(): SiteSettings {
  const db = getDb();
  const row = db.prepare("SELECT * FROM site_settings WHERE id = 'default'").get();
  if (!row) {
    throw new Error("Site settings record missing");
  }
  return mapSiteSettings(row);
}

export function getPublicCatalog(): PublicCatalogData {
  const db = getDb();
  const settings = getSiteSettings();
  const destinations = db
    .prepare("SELECT * FROM destinations WHERE status = 'published' ORDER BY sort_order ASC")
    .all()
    .map(mapDestination);
  const tours = db
    .prepare(
      "SELECT * FROM pilgrimage_tours WHERE status = 'published' ORDER BY featured_on_home DESC, updated_at DESC"
    )
    .all()
    .map(mapTour);
  const astrologers = db
    .prepare("SELECT * FROM astrologers WHERE status = 'published' ORDER BY updated_at DESC")
    .all()
    .map(mapAstrologer);
  const services = db
    .prepare(
      "SELECT * FROM homam_pooja_services WHERE status = 'published' ORDER BY updated_at DESC"
    )
    .all()
    .map(mapService);
  const hotels = db
    .prepare("SELECT * FROM hotels WHERE status = 'published' ORDER BY name ASC")
    .all()
    .map(mapHotel);

  return { settings, destinations, tours, astrologers, services, hotels };
}

export function getAdminCatalog() {
  const db = getDb();
  return {
    settings: getSiteSettings(),
    destinations: db
      .prepare("SELECT * FROM destinations ORDER BY sort_order ASC")
      .all()
      .map(mapDestination),
    tours: db
      .prepare("SELECT * FROM pilgrimage_tours ORDER BY updated_at DESC")
      .all()
      .map(mapTour),
    astrologers: db
      .prepare("SELECT * FROM astrologers ORDER BY updated_at DESC")
      .all()
      .map(mapAstrologer),
    services: db
      .prepare("SELECT * FROM homam_pooja_services ORDER BY updated_at DESC")
      .all()
      .map(mapService),
    hotels: db
      .prepare("SELECT * FROM hotels ORDER BY destination_slug ASC, name ASC")
      .all()
      .map(mapHotel),
    enquiries: db
      .prepare("SELECT * FROM enquiries ORDER BY created_at DESC LIMIT 250")
      .all()
      .map(mapEnquiry),
  };
}

export function updateSiteSettings(patch: Partial<SiteSettings>): SiteSettings {
  const db = getDb();
  const current = getSiteSettings();
  const next = { ...current, ...patch, updatedAt: new Date().toISOString() };
  db.prepare(
    `UPDATE site_settings SET
      site_name = ?, site_domain = ?, primary_phone = ?, whatsapp_enabled = ?,
      whatsapp_number = ?, contact_email = ?, office_address = ?, office_hours = ?,
      map_embed_url = ?, hero_headline = ?, hero_subheadline = ?,
      hero_image_url = ?, logo_image_url = ?, about_history_copy = ?,
      about_team_copy = ?, privacy_policy_copy = ?, terms_copy = ?,
      approved_testimonials_json = ?, approved_trust_stats_json = ?,
      approved_partners_json = ?, updated_at = ?
    WHERE id = 'default'`
  ).run(
    next.siteName,
    next.siteDomain,
    next.primaryPhone,
    next.whatsappEnabled ? 1 : 0,
    next.whatsappNumber,
    next.contactEmail,
    next.officeAddress,
    next.officeHours,
    next.mapEmbedUrl,
    next.heroHeadline,
    next.heroSubheadline,
    next.heroImageUrl,
    next.logoImageUrl,
    next.aboutHistoryCopy,
    next.aboutTeamCopy,
    next.privacyPolicyCopy,
    next.termsCopy,
    JSON.stringify(next.approvedTestimonials),
    JSON.stringify(next.approvedTrustStats),
    JSON.stringify(next.approvedPartners),
    next.updatedAt
  );
  return getSiteSettings();
}

export function upsertDestination(item: Destination): Destination {
  const db = getDb();
  const now = new Date().toISOString();
  const exists = db.prepare("SELECT id FROM destinations WHERE slug = ?").get(item.slug);
  if (exists) {
    db.prepare(
      `UPDATE destinations SET
        name = ?, tamil_name = ?, state_or_country = ?, region_group = ?, is_regional = ?,
        sub_areas_json = ?, aliases_json = ?, tagline = ?, intro_summary = ?,
        stay_guidance = ?, nearby_destination_slugs_json = ?, approved_image_url = ?,
        image_alt = ?, architectural_motif = ?, status = ?, featured_on_home = ?,
        sort_order = ?, seo_title = ?, seo_description = ?, updated_at = ?
      WHERE slug = ?`
    ).run(
      item.name,
      item.tamilName,
      item.stateOrCountry,
      item.regionGroup,
      item.isRegional ? 1 : 0,
      JSON.stringify(item.subAreas),
      JSON.stringify(item.aliases),
      item.tagline,
      item.introSummary,
      item.stayGuidance,
      JSON.stringify(item.nearbyDestinationSlugs),
      item.approvedImageUrl,
      item.imageAlt,
      item.architecturalMotif,
      item.status,
      item.featuredOnHome ? 1 : 0,
      item.sortOrder,
      item.seoTitle,
      item.seoDescription,
      now,
      item.slug
    );
  } else {
    const id = item.id || `dest_${item.slug}`;
    db.prepare(
      `INSERT INTO destinations (
        id, slug, name, tamil_name, state_or_country, region_group, is_regional,
        sub_areas_json, aliases_json, tagline, intro_summary, stay_guidance,
        nearby_destination_slugs_json, approved_image_url, image_alt,
        architectural_motif, status, featured_on_home, sort_order,
        seo_title, seo_description, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      item.slug,
      item.name,
      item.tamilName,
      item.stateOrCountry,
      item.regionGroup,
      item.isRegional ? 1 : 0,
      JSON.stringify(item.subAreas),
      JSON.stringify(item.aliases),
      item.tagline,
      item.introSummary,
      item.stayGuidance,
      JSON.stringify(item.nearbyDestinationSlugs),
      item.approvedImageUrl,
      item.imageAlt,
      item.architecturalMotif,
      item.status,
      item.featuredOnHome ? 1 : 0,
      item.sortOrder,
      item.seoTitle,
      item.seoDescription,
      now
    );
  }
  const updated = db.prepare("SELECT * FROM destinations WHERE slug = ?").get(item.slug);
  return mapDestination(updated!);
}

export function upsertTour(item: PilgrimageTour): PilgrimageTour {
  const db = getDb();
  const now = new Date().toISOString();
  const exists = db.prepare("SELECT id FROM pilgrimage_tours WHERE id = ? OR slug = ?").get(
    item.id || "",
    item.slug
  );
  if (exists) {
    db.prepare(
      `UPDATE pilgrimage_tours SET
        title = ?, tamil_title = ?, summary = ?, destination_slugs_json = ?,
        departure_cities_json = ?, duration_label = ?, duration_days = ?, transport_type = ?,
        available_dates_json = ?, recurring_schedule = ?, accommodation_details = ?,
        meal_details = ?, darshan_terms = ?, itinerary_json = ?, inclusions_json = ?,
        exclusions_json = ?, starting_price_inr = ?, pricing_terms = ?,
        cancellation_terms = ?, gallery_images_json = ?, featured_on_home = ?,
        status = ?, seo_title = ?, seo_description = ?, updated_at = ?
      WHERE slug = ?`
    ).run(
      item.title,
      item.tamilTitle,
      item.summary,
      JSON.stringify(item.destinationSlugs),
      JSON.stringify(item.departureCities),
      item.durationLabel,
      item.durationDays,
      item.transportType,
      JSON.stringify(item.availableDates),
      item.recurringSchedule,
      item.accommodationDetails,
      item.mealDetails,
      item.darshanTerms,
      JSON.stringify(item.itinerary),
      JSON.stringify(item.inclusions),
      JSON.stringify(item.exclusions),
      item.startingPriceInr,
      item.pricingTerms,
      item.cancellationTerms,
      JSON.stringify(item.galleryImages),
      item.featuredOnHome ? 1 : 0,
      item.status,
      item.seoTitle,
      item.seoDescription,
      now,
      item.slug
    );
  } else {
    db.prepare(
      `INSERT INTO pilgrimage_tours (
        id, slug, title, tamil_title, summary, destination_slugs_json, departure_cities_json,
        duration_label, duration_days, transport_type, available_dates_json, recurring_schedule,
        accommodation_details, meal_details, darshan_terms, itinerary_json,
        inclusions_json, exclusions_json, starting_price_inr, pricing_terms,
        cancellation_terms, gallery_images_json, featured_on_home, status,
        seo_title, seo_description, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      item.id || crypto.randomUUID(),
      item.slug,
      item.title,
      item.tamilTitle,
      item.summary,
      JSON.stringify(item.destinationSlugs),
      JSON.stringify(item.departureCities),
      item.durationLabel,
      item.durationDays,
      item.transportType,
      JSON.stringify(item.availableDates),
      item.recurringSchedule,
      item.accommodationDetails,
      item.mealDetails,
      item.darshanTerms,
      JSON.stringify(item.itinerary),
      JSON.stringify(item.inclusions),
      JSON.stringify(item.exclusions),
      item.startingPriceInr,
      item.pricingTerms,
      item.cancellationTerms,
      JSON.stringify(item.galleryImages),
      item.featuredOnHome ? 1 : 0,
      item.status,
      item.seoTitle,
      item.seoDescription,
      now
    );
  }
  const updated = db.prepare("SELECT * FROM pilgrimage_tours WHERE slug = ?").get(item.slug);
  return mapTour(updated!);
}

export function upsertAstrologer(item: Astrologer): Astrologer {
  const db = getDb();
  const now = new Date().toISOString();
  const exists = db.prepare("SELECT id FROM astrologers WHERE slug = ?").get(item.slug);
  if (exists) {
    db.prepare(
      `UPDATE astrologers SET
        display_name = ?, tamil_name = ?, biography = ?, specialisations_json = ?,
        languages_json = ?, consultation_modes_json = ?, duration_label = ?, fee_inr = ?,
        fee_notes = ?, approved_credentials = ?, approved_experience = ?,
        requires_birth_details = ?, birth_details_purpose = ?, approved_image_url = ?,
        image_alt = ?, status = ?, seo_title = ?, seo_description = ?, updated_at = ?
      WHERE slug = ?`
    ).run(
      item.displayName,
      item.tamilName,
      item.biography,
      JSON.stringify(item.specialisations),
      JSON.stringify(item.languages),
      JSON.stringify(item.consultationModes),
      item.durationLabel,
      item.feeInr,
      item.feeNotes,
      item.approvedCredentials,
      item.approvedExperience,
      item.requiresBirthDetails ? 1 : 0,
      item.birthDetailsPurpose,
      item.approvedImageUrl,
      item.imageAlt,
      item.status,
      item.seoTitle,
      item.seoDescription,
      now,
      item.slug
    );
  } else {
    db.prepare(
      `INSERT INTO astrologers (
        id, slug, display_name, tamil_name, biography, specialisations_json,
        languages_json, consultation_modes_json, duration_label, fee_inr, fee_notes,
        approved_credentials, approved_experience, requires_birth_details,
        birth_details_purpose, approved_image_url, image_alt, status,
        seo_title, seo_description, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      item.id || crypto.randomUUID(),
      item.slug,
      item.displayName,
      item.tamilName,
      item.biography,
      JSON.stringify(item.specialisations),
      JSON.stringify(item.languages),
      JSON.stringify(item.consultationModes),
      item.durationLabel,
      item.feeInr,
      item.feeNotes,
      item.approvedCredentials,
      item.approvedExperience,
      item.requiresBirthDetails ? 1 : 0,
      item.birthDetailsPurpose,
      item.approvedImageUrl,
      item.imageAlt,
      item.status,
      item.seoTitle,
      item.seoDescription,
      now
    );
  }
  const updated = db.prepare("SELECT * FROM astrologers WHERE slug = ?").get(item.slug);
  return mapAstrologer(updated!);
}

export function upsertService(item: HomamPoojaService): HomamPoojaService {
  const db = getDb();
  const now = new Date().toISOString();
  const exists = db.prepare("SELECT id FROM homam_pooja_services WHERE slug = ?").get(item.slug);
  if (exists) {
    db.prepare(
      `UPDATE homam_pooja_services SET
        title = ?, tamil_title = ?, service_type = ?, overview = ?, customary_purpose = ?,
        available_locations_json = ?, delivery_modes_json = ?, estimated_duration = ?,
        preparation_guidance = ?, materials_included_json = ?, price_inr = ?,
        pricing_notes = ?, approved_image_url = ?, image_alt = ?, status = ?,
        seo_title = ?, seo_description = ?, updated_at = ?
      WHERE slug = ?`
    ).run(
      item.title,
      item.tamilTitle,
      item.serviceType,
      item.overview,
      item.customaryPurpose,
      JSON.stringify(item.availableLocations),
      JSON.stringify(item.deliveryModes),
      item.estimatedDuration,
      item.preparationGuidance,
      JSON.stringify(item.materialsIncluded),
      item.priceInr,
      item.pricingNotes,
      item.approvedImageUrl,
      item.imageAlt,
      item.status,
      item.seoTitle,
      item.seoDescription,
      now,
      item.slug
    );
  } else {
    db.prepare(
      `INSERT INTO homam_pooja_services (
        id, slug, title, tamil_title, service_type, overview, customary_purpose,
        available_locations_json, delivery_modes_json, estimated_duration,
        preparation_guidance, materials_included_json, price_inr, pricing_notes,
        approved_image_url, image_alt, status, seo_title, seo_description, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      item.id || crypto.randomUUID(),
      item.slug,
      item.title,
      item.tamilTitle,
      item.serviceType,
      item.overview,
      item.customaryPurpose,
      JSON.stringify(item.availableLocations),
      JSON.stringify(item.deliveryModes),
      item.estimatedDuration,
      item.preparationGuidance,
      JSON.stringify(item.materialsIncluded),
      item.priceInr,
      item.pricingNotes,
      item.approvedImageUrl,
      item.imageAlt,
      item.status,
      item.seoTitle,
      item.seoDescription,
      now
    );
  }
  const updated = db
    .prepare("SELECT * FROM homam_pooja_services WHERE slug = ?")
    .get(item.slug);
  return mapService(updated!);
}

export function upsertHotel(item: Hotel): Hotel {
  const db = getDb();
  const now = new Date().toISOString();
  const exists = db.prepare("SELECT id FROM hotels WHERE slug = ?").get(item.slug);
  if (exists) {
    db.prepare(
      `UPDATE hotels SET
        destination_slug = ?, name = ?, city_or_area = ?, property_type = ?, overview = ?,
        room_types_json = ?, amenities_json = ?, check_in_time = ?, check_out_time = ?,
        distance_to_temple = ?, verified_temple_name = ?, map_url = ?,
        starting_price_inr = ?, pricing_terms = ?, approved_rating = ?,
        approved_images_json = ?, status = ?, seo_title = ?, seo_description = ?,
        updated_at = ?
      WHERE slug = ?`
    ).run(
      item.destinationSlug,
      item.name,
      item.cityOrArea,
      item.propertyType,
      item.overview,
      JSON.stringify(item.roomTypes),
      JSON.stringify(item.amenities),
      item.checkInTime,
      item.checkOutTime,
      item.distanceToTemple,
      item.verifiedTempleName,
      item.mapUrl,
      item.startingPriceInr,
      item.pricingTerms,
      item.approvedRating,
      JSON.stringify(item.approvedImages),
      item.status,
      item.seoTitle,
      item.seoDescription,
      now,
      item.slug
    );
  } else {
    db.prepare(
      `INSERT INTO hotels (
        id, slug, destination_slug, name, city_or_area, property_type, overview,
        room_types_json, amenities_json, check_in_time, check_out_time,
        distance_to_temple, verified_temple_name, map_url, starting_price_inr,
        pricing_terms, approved_rating, approved_images_json, status,
        seo_title, seo_description, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      item.id || crypto.randomUUID(),
      item.slug,
      item.destinationSlug,
      item.name,
      item.cityOrArea,
      item.propertyType,
      item.overview,
      JSON.stringify(item.roomTypes),
      JSON.stringify(item.amenities),
      item.checkInTime,
      item.checkOutTime,
      item.distanceToTemple,
      item.verifiedTempleName,
      item.mapUrl,
      item.startingPriceInr,
      item.pricingTerms,
      item.approvedRating,
      JSON.stringify(item.approvedImages),
      item.status,
      item.seoTitle,
      item.seoDescription,
      now
    );
  }
  const updated = db.prepare("SELECT * FROM hotels WHERE slug = ?").get(item.slug);
  return mapHotel(updated!);
}

export function findRecentDuplicateEnquiry(dedupHash: string): EnquiryRecord | null {
  const db = getDb();
  const tenMinAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const row = db
    .prepare(
      "SELECT * FROM enquiries WHERE dedup_hash = ? AND created_at >= ? ORDER BY created_at DESC LIMIT 1"
    )
    .get(dedupHash, tenMinAgo);
  return row ? mapEnquiry(row) : null;
}

export function createEnquiry(input: {
  enquiryType: EnquiryType;
  name: string;
  phone: string;
  email: string | null;
  targetSlug: string | null;
  targetLabel: string | null;
  destinationSlug: string | null;
  details: Record<string, string | number | boolean | undefined>;
  message: string;
  dedupHash: string;
  deliveryStatus: EnquiryRecord["deliveryStatus"];
}): EnquiryRecord {
  const db = getDb();
  const now = new Date().toISOString();
  const year = new Date().getUTCFullYear();
  const countRow = db.prepare("SELECT COUNT(*) as cnt FROM enquiries").get() as
    | { cnt: number }
    | undefined;
  const seq = String((Number(countRow?.cnt ?? 0) + 1)).padStart(4, "0");
  const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
  const referenceCode = `TI-${year}-${seq}-${suffix}`;
  const id = crypto.randomUUID();

  db.prepare(
    `INSERT INTO enquiries (
      id, reference_code, enquiry_type, name, phone, email,
      target_slug, target_label, destination_slug, details_json,
      message, status, delivery_status, dedup_hash, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    referenceCode,
    input.enquiryType,
    input.name,
    input.phone,
    input.email,
    input.targetSlug,
    input.targetLabel,
    input.destinationSlug,
    JSON.stringify(input.details),
    input.message,
    "new",
    input.deliveryStatus,
    input.dedupHash,
    now,
    now
  );

  const created = db.prepare("SELECT * FROM enquiries WHERE id = ?").get(id);
  return mapEnquiry(created!);
}

export function updateEnquiryStatus(id: string, status: EnquiryStatus): EnquiryRecord | null {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare("UPDATE enquiries SET status = ?, updated_at = ? WHERE id = ?").run(
    status,
    now,
    id
  );
  const updated = db.prepare("SELECT * FROM enquiries WHERE id = ?").get(id);
  return updated ? mapEnquiry(updated) : null;
}

export function deleteEnquiry(id: string): boolean {
  const db = getDb();
  const info = db.prepare("DELETE FROM enquiries WHERE id = ?").run(id);
  return info.changes > 0;
}

export const getAllAdminCollections = getAdminCatalog;

export function deleteRecordById(
  table: "pilgrimage_tours" | "astrologers" | "homam_pooja_services" | "hotels" | "enquiries",
  id: string
): boolean {
  const db = getDb();
  switch (table) {
    case "pilgrimage_tours":
      return db.prepare("DELETE FROM pilgrimage_tours WHERE id = ? OR slug = ?").run(id, id).changes > 0;
    case "astrologers":
      return db.prepare("DELETE FROM astrologers WHERE id = ? OR slug = ?").run(id, id).changes > 0;
    case "homam_pooja_services":
      return db.prepare("DELETE FROM homam_pooja_services WHERE id = ? OR slug = ?").run(id, id).changes > 0;
    case "hotels":
      return db.prepare("DELETE FROM hotels WHERE id = ? OR slug = ?").run(id, id).changes > 0;
    case "enquiries":
      return db.prepare("DELETE FROM enquiries WHERE id = ?").run(id).changes > 0;
  }
}
