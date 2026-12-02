import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Clock, Flame, MapPin, Search } from "lucide-react";
import { useCatalog } from "../context/CatalogContext.tsx";
import { Breadcrumbs } from "../components/Breadcrumbs.tsx";
import { ArchitecturalPlate } from "../components/ArchitecturalPlate.tsx";
import { EnquiryForm } from "../components/EnquiryForm.tsx";
import { resolveRouteSeo } from "../lib/seo.ts";

export function ServicesPage() {
  const { catalog } = useCatalog();
  const seo = resolveRouteSeo(
    "/homam-pooja-services",
    catalog,
    `https://${catalog.settings.siteDomain}`
  );

  const [query, setQuery] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");
  const [selectedMode, setSelectedMode] = useState("");

  const published = catalog.services;

  const typeOptions = useMemo(() => {
    const s = new Set<string>();
    published.forEach((svc) => s.add(svc.serviceType));
    return Array.from(s).sort();
  }, [published]);

  const locationOptions = useMemo(() => {
    const s = new Set<string>();
    published.forEach((svc) => svc.availableLocations.forEach((l) => s.add(l)));
    return Array.from(s).sort();
  }, [published]);

  const modeOptions = useMemo(() => {
    const s = new Set<string>();
    published.forEach((svc) => svc.deliveryModes.forEach((m) => s.add(m)));
    return Array.from(s).sort();
  }, [published]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return published.filter((svc) => {
      if (q) {
        const hay = `${svc.title} ${svc.serviceType} ${svc.overview} ${svc.availableLocations.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (selectedType && svc.serviceType !== selectedType) return false;
      if (selectedLocation && !svc.availableLocations.includes(selectedLocation)) {
        return false;
      }
      if (selectedMode && !svc.deliveryModes.includes(selectedMode)) return false;
      return true;
    });
  }, [published, query, selectedType, selectedLocation, selectedMode]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={seo.breadcrumbs} />

      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A8793C]">
          Vedic Rituals &amp; Temple Ceremonies
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-[#241B18] sm:text-5xl">
          Homam &amp; Pooja Service
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#5A4B44]">
          Arrange traditional Homam, family milestone ceremonies, and temple Pooja
          Sankalpams. All dates remain availability checks until verified and
          confirmed by the Temple India coordination team.
        </p>
      </div>

      {published.length > 0 ? (
        <>
          <div className="mt-8 rounded-2xl border border-[#DFD3BF] bg-white p-4 sm:p-5">
            <div className="grid gap-3 md:grid-cols-4">
              <div>
                <label htmlFor="svc-search" className="sr-only">
                  Search services
                </label>
                <div className="flex items-center rounded-lg border border-[#DFD3BF] bg-[#FBF7EF] px-3">
                  <Search className="h-4 w-4 text-[#A8793C]" aria-hidden="true" />
                  <input
                    id="svc-search"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search Homam or Pooja..."
                    className="min-h-[42px] w-full bg-transparent px-2.5 text-sm text-[#241B18] focus:outline-none"
                  />
                </div>
              </div>

              {typeOptions.length > 0 ? (
                <select
                  aria-label="Filter by service type"
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="min-h-[42px] rounded-lg border border-[#DFD3BF] bg-white px-3 text-sm text-[#241B18]"
                >
                  <option value="">All Service Types</option>
                  {typeOptions.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              ) : null}

              {locationOptions.length > 0 ? (
                <select
                  aria-label="Filter by location"
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                  className="min-h-[42px] rounded-lg border border-[#DFD3BF] bg-white px-3 text-sm text-[#241B18]"
                >
                  <option value="">All Locations</option>
                  {locationOptions.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              ) : null}

              {modeOptions.length > 0 ? (
                <select
                  aria-label="Filter by delivery mode"
                  value={selectedMode}
                  onChange={(e) => setSelectedMode(e.target.value)}
                  className="min-h-[42px] rounded-lg border border-[#DFD3BF] bg-white px-3 text-sm text-[#241B18]"
                >
                  <option value="">All Delivery Modes</option>
                  {modeOptions.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              ) : null}
            </div>
          </div>

          {filtered.length > 0 ? (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((svc) => (
                <article
                  key={svc.id}
                  className="group surface-card flex flex-col overflow-hidden rounded-2xl"
                >
                  <ArchitecturalPlate
                    imageUrl={svc.approvedImageUrl}
                    alt={svc.imageAlt}
                    title={svc.title}
                    subtitle={svc.serviceType}
                    badge={svc.deliveryModes[0] || svc.serviceType}
                  />
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <h2 className="font-display text-2xl font-semibold text-[#241B18]">
                        {svc.title}
                      </h2>
                      {svc.tamilTitle ? (
                        <p className="font-tamil mt-1 text-xs text-[#5A4B44]">
                          {svc.tamilTitle}
                        </p>
                      ) : null}
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#5A4B44]">
                        {svc.overview}
                      </p>
                      <dl className="mt-4 space-y-1.5 text-xs text-[#5A4B44]">
                        <div className="flex items-center gap-2">
                          <Clock className="h-3.5 w-3.5 text-[#A8793C]" aria-hidden="true" />
                          <span>Duration: {svc.estimatedDuration}</span>
                        </div>
                        {svc.availableLocations.length > 0 ? (
                          <div className="flex items-center gap-2">
                            <MapPin className="h-3.5 w-3.5 text-[#A8793C]" aria-hidden="true" />
                            <span>Locations: {svc.availableLocations.join(", ")}</span>
                          </div>
                        ) : null}
                      </dl>
                      <p className="mt-3 text-sm font-semibold text-[#701D2D]">
                        {svc.priceInr !== null
                          ? `INR ${svc.priceInr.toLocaleString("en-IN")}`
                          : "Check Availability & Rates"}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center gap-3">
                      <Link
                        to={`/homam-pooja-services/${svc.slug}`}
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-[#701D2D] px-4 py-2 text-sm font-medium text-white hover:bg-[#541421]"
                      >
                        View Service
                      </Link>
                      <Link
                        to={`/homam-pooja-services/${svc.slug}#check-availability`}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#DFD3BF] px-4 py-2 text-sm font-medium text-[#241B18] hover:border-[#A8793C]"
                      >
                        Check Availability
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-[#DFD3BF] bg-white p-8 text-center">
              <p className="font-display text-2xl font-semibold text-[#241B18]">
                No ceremonies match your filters
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedType("");
                  setSelectedLocation("");
                  setSelectedMode("");
                }}
                className="mt-4 inline-flex min-h-[42px] items-center rounded-lg bg-[#701D2D] px-5 py-2 text-sm font-medium text-white"
              >
                Reset Filters
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <div className="surface-card rounded-2xl p-6 sm:p-7">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#DFD3BF] bg-[#FBF7EF] text-[#701D2D]">
                <Flame className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-display text-3xl font-semibold text-[#241B18]">
                Check availability for Homam &amp; Pooja ceremonies
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#5A4B44]">
                Standard Homam and Pooja service packages are published once
                priest schedules and approved samagri inclusions are finalised.
                Share your preferred date, city or temple venue, and family
                participant count to check availability directly with our team.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <EnquiryForm
              defaultEnquiryType="homam-pooja"
              lockEnquiryType
              heading="Check Availability"
              subheading="Arrangements are confirmed only after the Temple India team responds with priest and venue confirmation."
              ctaLabel="Check Availability"
            />
          </div>
        </div>
      )}
    </div>
  );
}
