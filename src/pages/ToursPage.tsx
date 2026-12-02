import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Clock, MapPin, Search, TrainFront } from "lucide-react";
import { useCatalog } from "../context/CatalogContext.tsx";
import { Breadcrumbs } from "../components/Breadcrumbs.tsx";
import { ArchitecturalPlate } from "../components/ArchitecturalPlate.tsx";
import { EnquiryForm } from "../components/EnquiryForm.tsx";
import { resolveRouteSeo } from "../lib/seo.ts";

export function ToursPage() {
  const { catalog } = useCatalog();
  const seo = resolveRouteSeo(
    "/pilgrimage-tours",
    catalog,
    `https://${catalog.settings.siteDomain}`
  );

  const [query, setQuery] = useState("");
  const [selectedDestination, setSelectedDestination] = useState("");
  const [selectedDeparture, setSelectedDeparture] = useState("");
  const [selectedDuration, setSelectedDuration] = useState("");
  const [selectedTransport, setSelectedTransport] = useState("");

  const publishedTours = catalog.tours;

  // Only show filter dimensions supported by actual published tour data
  const destinationOptions = useMemo(() => {
    const slugs = new Set<string>();
    publishedTours.forEach((t) => t.destinationSlugs.forEach((s) => slugs.add(s)));
    return Array.from(slugs).map((slug) => ({
      slug,
      name: catalog.destinations.find((d) => d.slug === slug)?.name || slug,
    }));
  }, [publishedTours, catalog.destinations]);

  const departureOptions = useMemo(() => {
    const set = new Set<string>();
    publishedTours.forEach((t) => t.departureCities.forEach((c) => set.add(c)));
    return Array.from(set).sort();
  }, [publishedTours]);

  const durationOptions = useMemo(() => {
    const set = new Set<string>();
    publishedTours.forEach((t) => {
      if (t.durationLabel) set.add(t.durationLabel);
    });
    return Array.from(set);
  }, [publishedTours]);

  const transportOptions = useMemo(() => {
    const set = new Set<string>();
    publishedTours.forEach((t) => {
      if (t.transportType) set.add(t.transportType);
    });
    return Array.from(set);
  }, [publishedTours]);

  const filteredTours = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publishedTours.filter((tour) => {
      if (q) {
        const hay = `${tour.title} ${tour.summary} ${tour.destinationSlugs.join(" ")} ${tour.departureCities.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (selectedDestination && !tour.destinationSlugs.includes(selectedDestination)) {
        return false;
      }
      if (selectedDeparture && !tour.departureCities.includes(selectedDeparture)) {
        return false;
      }
      if (selectedDuration && tour.durationLabel !== selectedDuration) {
        return false;
      }
      if (selectedTransport && tour.transportType !== selectedTransport) {
        return false;
      }
      return true;
    });
  }, [
    publishedTours,
    query,
    selectedDestination,
    selectedDeparture,
    selectedDuration,
    selectedTransport,
  ]);

  const clearFilters = () => {
    setQuery("");
    setSelectedDestination("");
    setSelectedDeparture("");
    setSelectedDuration("");
    setSelectedTransport("");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={seo.breadcrumbs} />

      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A8793C]">
          Pilgrimage Tours
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-[#241B18] sm:text-5xl">
          Pilgrimage Circuits &amp; Custom Yatras
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#5A4B44]">
          Thoughtfully paced temple circuits across India and Nepal. Schedules,
          inclusions, and verified darshan details are published only once confirmed by
          our operations desk.
        </p>
      </div>

      {publishedTours.length > 0 ? (
        <>
          {/* Filter bar driven strictly by published tour attributes */}
          <div className="mt-8 rounded-2xl border border-[#DFD3BF] bg-white p-4 sm:p-5">
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
              <div className="lg:col-span-2">
                <label htmlFor="tour-search" className="sr-only">
                  Search tours
                </label>
                <div className="flex items-center rounded-lg border border-[#DFD3BF] bg-[#FBF7EF] px-3">
                  <Search className="h-4 w-4 text-[#A8793C]" aria-hidden="true" />
                  <input
                    id="tour-search"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search tour or temple..."
                    className="min-h-[42px] w-full bg-transparent px-2.5 text-sm text-[#241B18] focus:outline-none"
                  />
                </div>
              </div>

              {destinationOptions.length > 0 ? (
                <div>
                  <label htmlFor="tour-filter-dest" className="sr-only">
                    Filter by destination
                  </label>
                  <select
                    id="tour-filter-dest"
                    value={selectedDestination}
                    onChange={(e) => setSelectedDestination(e.target.value)}
                    className="min-h-[42px] w-full rounded-lg border border-[#DFD3BF] bg-white px-3 text-sm text-[#241B18]"
                  >
                    <option value="">All Destinations</option>
                    {destinationOptions.map((d) => (
                      <option key={d.slug} value={d.slug}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}

              {departureOptions.length > 0 ? (
                <div>
                  <label htmlFor="tour-filter-dep" className="sr-only">
                    Filter by departure city
                  </label>
                  <select
                    id="tour-filter-dep"
                    value={selectedDeparture}
                    onChange={(e) => setSelectedDeparture(e.target.value)}
                    className="min-h-[42px] w-full rounded-lg border border-[#DFD3BF] bg-white px-3 text-sm text-[#241B18]"
                  >
                    <option value="">All Departure Cities</option>
                    {departureOptions.map((c) => (
                      <option key={c} value={c}>
                        From {c}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}

              {durationOptions.length > 0 || transportOptions.length > 0 ? (
                <div className="flex gap-2">
                  {durationOptions.length > 0 ? (
                    <select
                      aria-label="Filter by duration"
                      value={selectedDuration}
                      onChange={(e) => setSelectedDuration(e.target.value)}
                      className="min-h-[42px] w-full rounded-lg border border-[#DFD3BF] bg-white px-2.5 text-sm text-[#241B18]"
                    >
                      <option value="">Duration</option>
                      {durationOptions.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  ) : null}
                  {transportOptions.length > 0 ? (
                    <select
                      aria-label="Filter by transport"
                      value={selectedTransport}
                      onChange={(e) => setSelectedTransport(e.target.value)}
                      className="min-h-[42px] w-full rounded-lg border border-[#DFD3BF] bg-white px-2.5 text-sm text-[#241B18]"
                    >
                      <option value="">Transport</option>
                      {transportOptions.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>

          {filteredTours.length > 0 ? (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredTours.map((tour) => (
                <article
                  key={tour.id}
                  className="group surface-card flex flex-col overflow-hidden rounded-2xl"
                >
                  <ArchitecturalPlate
                    imageUrl={tour.galleryImages[0]?.url}
                    alt={tour.galleryImages[0]?.alt}
                    title={tour.title}
                    subtitle={tour.durationLabel}
                    badge={tour.transportType}
                  />
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <h2 className="font-display text-2xl font-semibold text-[#241B18]">
                        {tour.title}
                      </h2>
                      {tour.tamilTitle ? (
                        <p className="font-tamil mt-1 text-xs text-[#5A4B44]">
                          {tour.tamilTitle}
                        </p>
                      ) : null}
                      <p className="mt-2 text-sm leading-relaxed text-[#5A4B44]">
                        {tour.summary}
                      </p>

                      <dl className="mt-4 space-y-1.5 text-xs text-[#5A4B44]">
                        {tour.departureCities.length > 0 ? (
                          <div className="flex items-center gap-2">
                            <MapPin className="h-3.5 w-3.5 text-[#A8793C]" aria-hidden="true" />
                            <span>Departures: {tour.departureCities.join(", ")}</span>
                          </div>
                        ) : null}
                        <div className="flex items-center gap-2">
                          <Clock className="h-3.5 w-3.5 text-[#A8793C]" aria-hidden="true" />
                          <span>{tour.durationLabel}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <TrainFront className="h-3.5 w-3.5 text-[#A8793C]" aria-hidden="true" />
                          <span>{tour.transportType}</span>
                        </div>
                        {tour.availableDates.length > 0 ? (
                          <div className="flex items-center gap-2">
                            <Calendar className="h-3.5 w-3.5 text-[#A8793C]" aria-hidden="true" />
                            <span>Next date: {tour.availableDates[0]}</span>
                          </div>
                        ) : null}
                      </dl>

                      <p className="mt-4 text-sm font-semibold text-[#701D2D]">
                        {tour.startingPriceInr !== null
                          ? `From INR ${tour.startingPriceInr.toLocaleString("en-IN")} per person`
                          : "Request itinerary and pricing"}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center gap-3">
                      <Link
                        to={`/pilgrimage-tours/${tour.slug}`}
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-[#701D2D] px-4 py-2 text-sm font-medium text-white hover:bg-[#541421]"
                      >
                        View Tour
                      </Link>
                      <Link
                        to={`/pilgrimage-tours/${tour.slug}#enquire`}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#DFD3BF] px-4 py-2 text-sm font-medium text-[#241B18] hover:border-[#A8793C]"
                      >
                        Enquire
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-[#DFD3BF] bg-white p-8 text-center">
              <p className="font-display text-2xl font-semibold text-[#241B18]">
                No tours match your current filters
              </p>
              <p className="mt-2 text-sm text-[#5A4B44]">
                Clear your search filters or request a custom itinerary below.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 inline-flex min-h-[42px] items-center rounded-lg bg-[#701D2D] px-5 py-2 text-sm font-medium text-white"
              >
                Reset Filters
              </button>
            </div>
          )}
        </>
      ) : (
        /* Empty published state when scheduled tours await publication approval */
        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <div className="surface-card rounded-2xl p-6 sm:p-7">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A8793C]">
                Custom Itinerary Desk
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-[#241B18]">
                Request a tailored pilgrimage itinerary
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#5A4B44]">
                Fixed-departure pilgrimage tour dates are published here only once
                transport, accommodation, and darshan terms are finalised. Right now,
                our coordination desk arranges bespoke family and senior group
                circuits across all 27 destinations.
              </p>
              <div className="mt-5 border-t border-[#DFD3BF] pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5A4B44]">
                  Popular Circuits on Request
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {[
                    { name: "Madurai & Rameswaram", slug: "rameswaram" },
                    { name: "Tirupati & Tiruttani", slug: "tirupati" },
                    { name: "Kashi, Ayodhya & Gaya", slug: "varanasi" },
                    { name: "Guruvayoor & Kollur", slug: "guruvayoor" },
                  ].map((item) => (
                    <Link
                      key={item.slug}
                      to={`/best-hotels/${item.slug}`}
                      className="rounded-full border border-[#DFD3BF] bg-[#FBF7EF] px-3 py-1.5 text-xs font-medium text-[#701D2D] hover:border-[#A8793C]"
                    >
                      {item.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <EnquiryForm
              defaultEnquiryType="pilgrimage-tour"
              heading="Request Itinerary & Pricing"
              subheading="Share your preferred temples, departure city, and dates. Our team prepares a custom plan without obligation."
              ctaLabel="Review Tour Request"
            />
          </div>
        </div>
      )}
    </div>
  );
}
