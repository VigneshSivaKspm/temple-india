export type PublishStatus = "published" | "draft";

export type ArchitecturalMotif =
  | "gopuram"
  | "shikhara"
  | "ghat"
  | "mandapam"
  | "himalayan";

export type RegionGroup =
  | "Tamil Nadu"
  | "Andhra Pradesh & Karnataka"
  | "Kerala"
  | "North & West India"
  | "Odisha & Bihar"
  | "Nepal";

export interface Destination {
  id: string;
  slug: string;
  name: string;
  tamilName: string | null;
  stateOrCountry: string;
  regionGroup: RegionGroup;
  isRegional: boolean;
  subAreas: string[];
  aliases: string[];
  tagline: string;
  introSummary: string;
  stayGuidance: string;
  nearbyDestinationSlugs: string[];
  approvedImageUrl: string | null;
  imageAlt: string | null;
  architecturalMotif: ArchitecturalMotif;
  status: PublishStatus;
  featuredOnHome: boolean;
  sortOrder: number;
  seoTitle: string;
  seoDescription: string;
  updatedAt: string;
}

export interface TourItineraryDay {
  day: number;
  title: string;
  description: string;
  templeStops: string[];
}

export interface MediaImage {
  url: string;
  alt: string;
}

export interface PilgrimageTour {
  id: string;
  slug: string;
  title: string;
  tamilTitle: string | null;
  summary: string;
  destinationSlugs: string[];
  departureCities: string[];
  durationLabel: string;
  durationDays: number;
  transportType: string;
  availableDates: string[];
  recurringSchedule: string | null;
  accommodationDetails: string | null;
  mealDetails: string | null;
  darshanTerms: string | null;
  itinerary: TourItineraryDay[];
  inclusions: string[];
  exclusions: string[];
  startingPriceInr: number | null;
  pricingTerms: string | null;
  cancellationTerms: string | null;
  galleryImages: MediaImage[];
  featuredOnHome: boolean;
  status: PublishStatus;
  seoTitle: string;
  seoDescription: string;
  updatedAt: string;
}

export interface Astrologer {
  id: string;
  slug: string;
  displayName: string;
  tamilName: string | null;
  biography: string;
  specialisations: string[];
  languages: string[];
  consultationModes: string[];
  durationLabel: string;
  feeInr: number | null;
  feeNotes: string | null;
  approvedCredentials: string | null;
  approvedExperience: string | null;
  requiresBirthDetails: boolean;
  birthDetailsPurpose: string | null;
  approvedImageUrl: string | null;
  imageAlt: string | null;
  status: PublishStatus;
  seoTitle: string;
  seoDescription: string;
  updatedAt: string;
}

export type HomamServiceType =
  | "Homam"
  | "Pooja"
  | "Archana & Sankalpam"
  | "Parihara Ritual";

export interface HomamPoojaService {
  id: string;
  slug: string;
  title: string;
  tamilTitle: string | null;
  serviceType: HomamServiceType;
  overview: string;
  customaryPurpose: string;
  availableLocations: string[];
  deliveryModes: string[];
  estimatedDuration: string;
  preparationGuidance: string;
  materialsIncluded: string[];
  priceInr: number | null;
  pricingNotes: string | null;
  approvedImageUrl: string | null;
  imageAlt: string | null;
  status: PublishStatus;
  seoTitle: string;
  seoDescription: string;
  updatedAt: string;
}

export interface HotelRoomType {
  name: string;
  occupancy: string;
  notes?: string;
}

export interface Hotel {
  id: string;
  slug: string;
  destinationSlug: string;
  name: string;
  cityOrArea: string | null;
  propertyType: string;
  overview: string;
  roomTypes: HotelRoomType[];
  amenities: string[];
  checkInTime: string | null;
  checkOutTime: string | null;
  distanceToTemple: string | null;
  verifiedTempleName: string | null;
  mapUrl: string | null;
  startingPriceInr: number | null;
  pricingTerms: string | null;
  approvedRating: number | null;
  approvedImages: MediaImage[];
  status: PublishStatus;
  seoTitle: string;
  seoDescription: string;
  updatedAt: string;
}

export type EnquiryType =
  | "general"
  | "pilgrimage-tour"
  | "astrology"
  | "homam-pooja"
  | "hotel-stay";

export type EnquiryStatus = "new" | "contacted" | "confirmed" | "archived";

export interface EnquiryRecord {
  id: string;
  referenceCode: string;
  enquiryType: EnquiryType;
  name: string;
  phone: string;
  email: string | null;
  targetSlug: string | null;
  targetLabel: string | null;
  destinationSlug: string | null;
  details: Record<string, string | number | boolean | undefined>;
  message: string;
  status: EnquiryStatus;
  deliveryStatus: "stored_pending_notification" | "forwarded_webhook" | "forwarded_email";
  dedupHash: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApprovedTestimonial {
  quote: string;
  author: string;
  context?: string;
}

export interface ApprovedTrustStat {
  value: string;
  label: string;
}

export interface ApprovedPartner {
  name: string;
  logoUrl?: string;
}

export interface SiteSettings {
  id: string;
  siteName: string;
  siteDomain: string;
  primaryPhone: string;
  whatsappEnabled: boolean;
  whatsappNumber: string | null;
  contactEmail: string | null;
  officeAddress: string | null;
  officeHours: string | null;
  mapEmbedUrl: string | null;
  heroHeadline: string;
  heroSubheadline: string;
  heroImageUrl: string;
  logoImageUrl: string;
  aboutHistoryCopy: string | null;
  aboutTeamCopy: string | null;
  privacyPolicyCopy: string | null;
  termsCopy: string | null;
  approvedTestimonials: ApprovedTestimonial[];
  approvedTrustStats: ApprovedTrustStat[];
  approvedPartners: ApprovedPartner[];
  updatedAt: string;
}

export interface PublicCatalogData {
  settings: SiteSettings;
  destinations: Destination[];
  tours: PilgrimageTour[];
  astrologers: Astrologer[];
  services: HomamPoojaService[];
  hotels: Hotel[];
}

