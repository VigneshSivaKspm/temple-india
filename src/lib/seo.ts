import type { PublicCatalogData } from "./types.ts";

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface RouteSeoMeta {
  title: string;
  description: string;
  canonicalPath: string;
  ogImage: string;
  noindex?: boolean;
  statusCode: number;
  breadcrumbs: BreadcrumbItem[];
  jsonLd: Record<string, unknown>[];
}

export function normalizeBaseUrl(siteUrl: string): string {
  return siteUrl.replace(/\/+$/, "");
}

function buildOrganizationSchema(catalog: PublicCatalogData, baseUrl: string) {
  const { settings } = catalog;
  const org: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.siteName,
    url: baseUrl,
    telephone: settings.primaryPhone,
    logo: `${baseUrl}${settings.logoImageUrl.startsWith("/") ? "" : "/"}${settings.logoImageUrl}`,
  };
  if (settings.contactEmail) {
    org.email = settings.contactEmail;
  }
  if (settings.officeAddress) {
    org.address = {
      "@type": "PostalAddress",
      streetAddress: settings.officeAddress,
    };
  }
  return org;
}

function buildBreadcrumbSchema(breadcrumbs: BreadcrumbItem[], baseUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbs.map((crumb, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: crumb.name,
      item: `${baseUrl}${crumb.path === "/" ? "" : crumb.path}`,
    })),
  };
}

export function resolveRouteSeo(
  pathname: string,
  catalog: PublicCatalogData,
  siteUrl = "https://www.templeindia.in"
): RouteSeoMeta {
  const baseUrl = normalizeBaseUrl(siteUrl);
  const cleanPath = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  const defaultOg = `${baseUrl}${catalog.settings.heroImageUrl.startsWith("/") ? "" : "/"}${catalog.settings.heroImageUrl}`;

  const orgSchema = buildOrganizationSchema(catalog, baseUrl);

  if (cleanPath === "/") {
    const breadcrumbs: BreadcrumbItem[] = [{ name: "Home", path: "/" }];
    return {
      title: "Temple India | Pilgrimage Tours, Temple Stays, Astrologers & Homam Services",
      description:
        "Plan your next pilgrimage with Temple India. Explore pilgrimage tours, verified temple stays across 27 sacred destinations, astrology consultations, and Homam & Pooja services.",
      canonicalPath: "/",
      ogImage: defaultOg,
      statusCode: 200,
      breadcrumbs,
      jsonLd: [orgSchema],
    };
  }

  if (cleanPath === "/about") {
    const breadcrumbs: BreadcrumbItem[] = [
      { name: "Home", path: "/" },
      { name: "About", path: "/about" },
    ];
    return {
      title: "About Temple India | Pilgrimage Coordination & Devotional Travel",
      description:
        "Learn how Temple India helps families, senior travellers, and first-time pilgrims coordinate temple tours, nearby stays, astrologers, and Homam & Pooja arrangements.",
      canonicalPath: "/about",
      ogImage: defaultOg,
      statusCode: 200,
      breadcrumbs,
      jsonLd: [orgSchema, buildBreadcrumbSchema(breadcrumbs, baseUrl)],
    };
  }

  if (cleanPath === "/pilgrimage-tours") {
    const breadcrumbs: BreadcrumbItem[] = [
      { name: "Home", path: "/" },
      { name: "Pilgrimage Tours", path: "/pilgrimage-tours" },
    ];
    return {
      title: "Pilgrimage Tours Across India & Nepal | Temple India",
      description:
        "Explore curated and custom pilgrimage circuits across Tamil Nadu, Tirupati, Kashi, Ayodhya, Rameswaram, Gujarat, Odisha, and Nepal with Temple India.",
      canonicalPath: "/pilgrimage-tours",
      ogImage: defaultOg,
      statusCode: 200,
      breadcrumbs,
      jsonLd: [orgSchema, buildBreadcrumbSchema(breadcrumbs, baseUrl)],
    };
  }

  if (cleanPath.startsWith("/pilgrimage-tours/")) {
    const slug = cleanPath.slice("/pilgrimage-tours/".length);
    const tour = catalog.tours.find((t) => t.slug === slug);
    if (!tour) {
      return notFoundMeta(cleanPath, catalog, baseUrl, defaultOg);
    }
    const breadcrumbs: BreadcrumbItem[] = [
      { name: "Home", path: "/" },
      { name: "Pilgrimage Tours", path: "/pilgrimage-tours" },
      { name: tour.title, path: `/pilgrimage-tours/${tour.slug}` },
    ];
    const tourOg = tour.galleryImages[0]?.url
      ? resolveAbsoluteMedia(tour.galleryImages[0].url, baseUrl)
      : defaultOg;
    return {
      title: tour.seoTitle || `${tour.title} | Temple India`,
      description: tour.seoDescription || tour.summary,
      canonicalPath: `/pilgrimage-tours/${tour.slug}`,
      ogImage: tourOg,
      statusCode: 200,
      breadcrumbs,
      jsonLd: [orgSchema, buildBreadcrumbSchema(breadcrumbs, baseUrl)],
    };
  }

  if (cleanPath === "/astrologers") {
    const breadcrumbs: BreadcrumbItem[] = [
      { name: "Home", path: "/" },
      { name: "Astrologers", path: "/astrologers" },
    ];
    return {
      title: "Astrology Consultations | Vedic Horoscope & Muhurtham | Temple India",
      description:
        "Request thoughtful online or in-person astrology consultations for horoscope guidance, Muhurtham timing, and traditional parihara insights.",
      canonicalPath: "/astrologers",
      ogImage: defaultOg,
      statusCode: 200,
      breadcrumbs,
      jsonLd: [orgSchema, buildBreadcrumbSchema(breadcrumbs, baseUrl)],
    };
  }

  if (cleanPath.startsWith("/astrologers/")) {
    const slug = cleanPath.slice("/astrologers/".length);
    const astrologer = catalog.astrologers.find((a) => a.slug === slug);
    if (!astrologer) {
      return notFoundMeta(cleanPath, catalog, baseUrl, defaultOg);
    }
    const breadcrumbs: BreadcrumbItem[] = [
      { name: "Home", path: "/" },
      { name: "Astrologers", path: "/astrologers" },
      { name: astrologer.displayName, path: `/astrologers/${astrologer.slug}` },
    ];
    const astroOg = astrologer.approvedImageUrl
      ? resolveAbsoluteMedia(astrologer.approvedImageUrl, baseUrl)
      : defaultOg;
    return {
      title: astrologer.seoTitle || `${astrologer.displayName} | Astrologer | Temple India`,
      description: astrologer.seoDescription || astrologer.biography,
      canonicalPath: `/astrologers/${astrologer.slug}`,
      ogImage: astroOg,
      statusCode: 200,
      breadcrumbs,
      jsonLd: [orgSchema, buildBreadcrumbSchema(breadcrumbs, baseUrl)],
    };
  }

  if (cleanPath === "/homam-pooja-services") {
    const breadcrumbs: BreadcrumbItem[] = [
      { name: "Home", path: "/" },
      { name: "Homam & Pooja Service", path: "/homam-pooja-services" },
    ];
    return {
      title: "Homam & Pooja Services | Availability & Sacred Arrangements | Temple India",
      description:
        "Arrange traditional Homam, Pooja, and Sankalpam rituals at revered temples or family residences. Check date availability with the Temple India team.",
      canonicalPath: "/homam-pooja-services",
      ogImage: defaultOg,
      statusCode: 200,
      breadcrumbs,
      jsonLd: [orgSchema, buildBreadcrumbSchema(breadcrumbs, baseUrl)],
    };
  }

  if (cleanPath.startsWith("/homam-pooja-services/")) {
    const slug = cleanPath.slice("/homam-pooja-services/".length);
    const svc = catalog.services.find((s) => s.slug === slug);
    if (!svc) {
      return notFoundMeta(cleanPath, catalog, baseUrl, defaultOg);
    }
    const breadcrumbs: BreadcrumbItem[] = [
      { name: "Home", path: "/" },
      { name: "Homam & Pooja Service", path: "/homam-pooja-services" },
      { name: svc.title, path: `/homam-pooja-services/${svc.slug}` },
    ];
    const svcOg = svc.approvedImageUrl
      ? resolveAbsoluteMedia(svc.approvedImageUrl, baseUrl)
      : defaultOg;
    return {
      title: svc.seoTitle || `${svc.title} | Homam & Pooja Service | Temple India`,
      description: svc.seoDescription || svc.overview,
      canonicalPath: `/homam-pooja-services/${svc.slug}`,
      ogImage: svcOg,
      statusCode: 200,
      breadcrumbs,
      jsonLd: [orgSchema, buildBreadcrumbSchema(breadcrumbs, baseUrl)],
    };
  }

  if (cleanPath === "/best-hotels") {
    const breadcrumbs: BreadcrumbItem[] = [
      { name: "Home", path: "/" },
      { name: "Best Hotels", path: "/best-hotels" },
    ];
    return {
      title: "Best Hotels Near Temples Across 27 Sacred Destinations | Temple India",
      description:
        "Browse stays near sacred shrines across 27 pilgrimage destinations including Tirupati, Madurai, Rameswaram, Tiruvannamalai, Guruvayoor, Varanasi, Ayodhya, Gujarat, Odisha, and Nepal.",
      canonicalPath: "/best-hotels",
      ogImage: defaultOg,
      statusCode: 200,
      breadcrumbs,
      jsonLd: [orgSchema, buildBreadcrumbSchema(breadcrumbs, baseUrl)],
    };
  }

  if (cleanPath.startsWith("/best-hotels/")) {
    const remainder = cleanPath.slice("/best-hotels/".length);
    const segments = remainder.split("/").filter(Boolean);
    if (segments.length === 1) {
      const destSlug = segments[0];
      const dest = catalog.destinations.find((d) => d.slug === destSlug);
      if (!dest) {
        return notFoundMeta(cleanPath, catalog, baseUrl, defaultOg);
      }
      const breadcrumbs: BreadcrumbItem[] = [
        { name: "Home", path: "/" },
        { name: "Best Hotels", path: "/best-hotels" },
        { name: dest.name, path: `/best-hotels/${dest.slug}` },
      ];
      const destOg = dest.approvedImageUrl
        ? resolveAbsoluteMedia(dest.approvedImageUrl, baseUrl)
        : defaultOg;
      return {
        title: dest.seoTitle || `Best Hotels in ${dest.name} | Temple India`,
        description: dest.seoDescription || dest.introSummary,
        canonicalPath: `/best-hotels/${dest.slug}`,
        ogImage: destOg,
        statusCode: 200,
        breadcrumbs,
        jsonLd: [orgSchema, buildBreadcrumbSchema(breadcrumbs, baseUrl)],
      };
    }

    if (segments.length === 2) {
      const [destSlug, hotelSlug] = segments;
      const dest = catalog.destinations.find((d) => d.slug === destSlug);
      const hotel = catalog.hotels.find(
        (h) => h.destinationSlug === destSlug && h.slug === hotelSlug
      );
      if (!dest || !hotel) {
        return notFoundMeta(cleanPath, catalog, baseUrl, defaultOg);
      }
      const breadcrumbs: BreadcrumbItem[] = [
        { name: "Home", path: "/" },
        { name: "Best Hotels", path: "/best-hotels" },
        { name: dest.name, path: `/best-hotels/${dest.slug}` },
        { name: hotel.name, path: `/best-hotels/${dest.slug}/${hotel.slug}` },
      ];
      const hotelOg = hotel.approvedImages[0]?.url
        ? resolveAbsoluteMedia(hotel.approvedImages[0].url, baseUrl)
        : defaultOg;
      return {
        title: hotel.seoTitle || `${hotel.name} in ${dest.name} | Temple India`,
        description: hotel.seoDescription || hotel.overview,
        canonicalPath: `/best-hotels/${dest.slug}/${hotel.slug}`,
        ogImage: hotelOg,
        statusCode: 200,
        breadcrumbs,
        jsonLd: [orgSchema, buildBreadcrumbSchema(breadcrumbs, baseUrl)],
      };
    }
  }

  if (cleanPath === "/contact") {
    const breadcrumbs: BreadcrumbItem[] = [
      { name: "Home", path: "/" },
      { name: "Contact", path: "/contact" },
    ];
    return {
      title: "Contact Temple India | +91 96550 30405 | Pilgrimage Enquiries",
      description:
        "Reach Temple India on +91 96550 30405 or send a detailed enquiry for pilgrimage tours, temple stays, astrologer consultations, and Homam & Pooja services.",
      canonicalPath: "/contact",
      ogImage: defaultOg,
      statusCode: 200,
      breadcrumbs,
      jsonLd: [orgSchema, buildBreadcrumbSchema(breadcrumbs, baseUrl)],
    };
  }

  if (cleanPath === "/privacy-policy" && catalog.settings.privacyPolicyCopy) {
    const breadcrumbs: BreadcrumbItem[] = [
      { name: "Home", path: "/" },
      { name: "Privacy Policy", path: "/privacy-policy" },
    ];
    return {
      title: "Privacy Policy | Temple India",
      description: "Privacy Policy for Temple India (www.templeindia.in).",
      canonicalPath: "/privacy-policy",
      ogImage: defaultOg,
      statusCode: 200,
      breadcrumbs,
      jsonLd: [orgSchema, buildBreadcrumbSchema(breadcrumbs, baseUrl)],
    };
  }

  if (cleanPath === "/terms" && catalog.settings.termsCopy) {
    const breadcrumbs: BreadcrumbItem[] = [
      { name: "Home", path: "/" },
      { name: "Terms & Conditions", path: "/terms" },
    ];
    return {
      title: "Terms & Conditions | Temple India",
      description: "Terms and Conditions for Temple India (www.templeindia.in).",
      canonicalPath: "/terms",
      ogImage: defaultOg,
      statusCode: 200,
      breadcrumbs,
      jsonLd: [orgSchema, buildBreadcrumbSchema(breadcrumbs, baseUrl)],
    };
  }

  if (cleanPath === "/admin" || cleanPath.startsWith("/admin/")) {
    return {
      title: "Editorial Studio | Temple India CMS",
      description: "Internal content management studio for Temple India.",
      canonicalPath: "/admin",
      ogImage: defaultOg,
      noindex: true,
      statusCode: 200,
      breadcrumbs: [{ name: "Admin", path: "/admin" }],
      jsonLd: [],
    };
  }

  return notFoundMeta(cleanPath, catalog, baseUrl, defaultOg);
}

function notFoundMeta(
  path: string,
  catalog: PublicCatalogData,
  baseUrl: string,
  defaultOg: string
): RouteSeoMeta {
  return {
    title: "Page Not Found | Temple India",
    description: "The requested Temple India page could not be found.",
    canonicalPath: path,
    ogImage: defaultOg,
    noindex: true,
    statusCode: 404,
    breadcrumbs: [{ name: "Home", path: "/" }],
    jsonLd: [buildOrganizationSchema(catalog, baseUrl)],
  };
}

function resolveAbsoluteMedia(url: string, baseUrl: string): string {
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${baseUrl}${url.startsWith("/") ? "" : "/"}${url}`;
}

export function renderHeadTags(meta: RouteSeoMeta, siteUrl: string): string {
  const baseUrl = normalizeBaseUrl(siteUrl);
  const canonicalUrl = `${baseUrl}${meta.canonicalPath === "/" ? "" : meta.canonicalPath}`;
  const esc = (s: string) =>
    s
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

  const lines = [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
    `<link rel="canonical" href="${esc(canonicalUrl)}" />`,
    meta.noindex
      ? `<meta name="robots" content="noindex, nofollow" />`
      : `<meta name="robots" content="index, follow" />`,
    `<meta property="og:site_name" content="Temple India" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:url" content="${esc(canonicalUrl)}" />`,
    `<meta property="og:image" content="${esc(meta.ogImage)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    `<meta name="twitter:image" content="${esc(meta.ogImage)}" />`,
  ];

  for (const schema of meta.jsonLd) {
    const safeJson = JSON.stringify(schema).replace(/</g, "\\u003c");
    lines.push(`<script type="application/ld+json">${safeJson}</script>`);
  }

  return lines.join("\n    ");
}

export function generateSitemapXml(catalog: PublicCatalogData, siteUrl: string): string {
  const baseUrl = normalizeBaseUrl(siteUrl);
  const staticPaths = [
    { path: "/", priority: "1.0", changefreq: "weekly" },
    { path: "/about", priority: "0.7", changefreq: "monthly" },
    { path: "/pilgrimage-tours", priority: "0.9", changefreq: "weekly" },
    { path: "/astrologers", priority: "0.8", changefreq: "weekly" },
    { path: "/homam-pooja-services", priority: "0.8", changefreq: "weekly" },
    { path: "/best-hotels", priority: "0.95", changefreq: "weekly" },
    { path: "/contact", priority: "0.7", changefreq: "monthly" },
  ];

  if (catalog.settings.privacyPolicyCopy) {
    staticPaths.push({ path: "/privacy-policy", priority: "0.3", changefreq: "yearly" });
  }
  if (catalog.settings.termsCopy) {
    staticPaths.push({ path: "/terms", priority: "0.3", changefreq: "yearly" });
  }

  const urls: { loc: string; lastmod: string; priority: string; changefreq: string }[] = [];
  const settingsDate = catalog.settings.updatedAt.slice(0, 10);

  for (const sp of staticPaths) {
    urls.push({
      loc: `${baseUrl}${sp.path === "/" ? "" : sp.path}`,
      lastmod: settingsDate,
      priority: sp.priority,
      changefreq: sp.changefreq,
    });
  }

  // Only published destinations, tours, astrologers, services, and hotels
  for (const dest of catalog.destinations) {
    if (dest.status !== "published") continue;
    urls.push({
      loc: `${baseUrl}/best-hotels/${dest.slug}`,
      lastmod: dest.updatedAt.slice(0, 10),
      priority: "0.85",
      changefreq: "weekly",
    });
  }

  for (const tour of catalog.tours) {
    if (tour.status !== "published") continue;
    urls.push({
      loc: `${baseUrl}/pilgrimage-tours/${tour.slug}`,
      lastmod: tour.updatedAt.slice(0, 10),
      priority: "0.8",
      changefreq: "weekly",
    });
  }

  for (const astro of catalog.astrologers) {
    if (astro.status !== "published") continue;
    urls.push({
      loc: `${baseUrl}/astrologers/${astro.slug}`,
      lastmod: astro.updatedAt.slice(0, 10),
      priority: "0.7",
      changefreq: "monthly",
    });
  }

  for (const svc of catalog.services) {
    if (svc.status !== "published") continue;
    urls.push({
      loc: `${baseUrl}/homam-pooja-services/${svc.slug}`,
      lastmod: svc.updatedAt.slice(0, 10),
      priority: "0.75",
      changefreq: "monthly",
    });
  }

  for (const hotel of catalog.hotels) {
    if (hotel.status !== "published") continue;
    urls.push({
      loc: `${baseUrl}/best-hotels/${hotel.destinationSlug}/${hotel.slug}`,
      lastmod: hotel.updatedAt.slice(0, 10),
      priority: "0.75",
      changefreq: "weekly",
    });
  }

  const xmlItems = urls
    .map(
      (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${xmlItems}
</urlset>`;
}

export function generateRobotsTxt(siteUrl: string): string {
  const baseUrl = normalizeBaseUrl(siteUrl);
  return `User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/

Sitemap: ${baseUrl}/sitemap.xml
`;
}
