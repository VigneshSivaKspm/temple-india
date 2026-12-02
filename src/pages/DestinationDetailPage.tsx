import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, Building2, CheckCircle2, MapPin, Star } from "lucide-react";
import { useCatalog } from "../context/CatalogContext.tsx";
import { Breadcrumbs } from "../components/Breadcrumbs.tsx";
import { ArchitecturalPlate } from "../components/ArchitecturalPlate.tsx";
import { EnquiryForm } from "../components/EnquiryForm.tsx";
import { NotFoundPage } from "./NotFoundPage.tsx";
import type { Hotel } from "../lib/types.ts";

export function DestinationDetailPage() {
  const { destinationSlug } = useParams();
  const { catalog } = useCatalog();
  const dest = catalog.destinations.find((d) => d.slug === destinationSlug);

  const [propertyTypeFilter, setPropertyTypeFilter] = useState("");
  const [amenityFilter, setAmenityFilter] = useState("");
  const [areaFilter, setAreaFilter] = useState("");

  const destHotels = useMemo(() => {
    if (!dest) return [];
    return catalog.hotels.filter((h) => h.destinationSlug === dest.slug);
  }, [catalog.hotels, dest]);

  const propertyTypes = useMemo(() => {
    const s = new Set<string>();
    destHotels.forEach((h) => s.add(h.propertyType));
    return Array.from(s).sort();
  }, [destHotels]);

  const amenities = useMemo(() => {
    const s = new Set<string>();
    destHotels.forEach((h) => h.amenities.forEach((a) => s.add(a)));
    return Array.from(s).sort();
  }, [destHotels]);

  const areas = useMemo(() => {
    const s = new Set<string>();
    destHotels.forEach((h) => {
      if (h.cityOrArea) s.add(h.cityOrArea);
    });
    return Array.from(s).sort();
  }, [destHotels]);

  const filteredHotels = useMemo(() => {
    return destHotels.filter((h) => {
      if (propertyTypeFilter && h.propertyType !== propertyTypeFilter)
        return false;
      if (amenityFilter && !h.amenities.includes(amenityFilter)) return false;
      if (areaFilter && h.cityOrArea !== areaFilter) return false;
      return true;
    });
  }, [destHotels, propertyTypeFilter, amenityFilter, areaFilter]);

  const groupedHotels = useMemo(() => {
    if (!dest?.isRegional) {
      return [{ area: null, items: filteredHotels }];
    }
    const groups = new Map<string, Hotel[]>();
    for (const hotel of filteredHotels) {
      const key = hotel.cityOrArea || "Other Pilgrimage Locations";
      const list = groups.get(key) || [];
      list.push(hotel);
      groups.set(key, list);
    }
    return Array.from(groups.entries()).map(([area, items]) => ({ area, items }));
  }, [dest, filteredHotels]);

  if (!dest) {
    return <NotFoundPage />;
  }

  const relatedTours = catalog.tours.filter((t) =>
    t.destinationSlugs.includes(dest.slug)
  );
  const nearbyDestinations = catalog.destinations.filter((d) =>
    dest.nearbyDestinationSlugs.includes(d.slug)
  );

  // Only show hotel filters when enough published listings exist to make filtering useful
  const showHotelFilters = destHotels.length >= 2;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Best Hotels", path: "/best-hotels" },
          { name: dest.name, path: `/best-hotels/${dest.slug}` },
        ]}
      />

      {/* Destination Intro Header */}
      <section className="grid gap-8 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-[#A8793C]/40 bg-white px-3 py-1 text-xs font-medium text-[#701D2D]">
              {dest.stateOrCountry}
            </span>
            {dest.isRegional ? (
              <span className="rounded-full border border-[#DFD3BF] bg-[#F3EBDD] px-3 py-1 text-xs font-medium text-[#241B18]">
                Regional Pilgrimage Directory
              </span>
            ) : null}
          </div>

          <h1 className="mt-3 font-display text-4xl font-bold text-[#241B18] sm:text-5xl">
            Best Hotels in {dest.name}
          </h1>
          {dest.tamilName ? (
            <p className="font-tamil mt-1.5 text-lg text-[#701D2D]">
              {dest.tamilName}
            </p>
          ) : null}

          <p className="mt-4 text-base leading-relaxed text-[#5A4B44]">
            {dest.introSummary}
          </p>

          <div className="mt-5 rounded-xl border border-[#DFD3BF] bg-white p-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A8793C]">
              Where to Stay Guidance
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#5A4B44]">
              {dest.stayGuidance}
            </p>
          </div>

          {dest.isRegional && dest.subAreas.length > 0 ? (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#5A4B44]">
                Key Pilgrimage Areas:
              </span>
              {dest.subAreas.map((area) => (
                <span
                  key={area}
                  className="rounded-full border border-[#DFD3BF] bg-[#FBF7EF] px-3 py-1 text-xs font-medium text-[#241B18]"
                >
                  {area}
                </span>
              ))}
            </div>
          ) : null}

          <div className="mt-6">
            <a
              href="#request-stay-options"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#701D2D] px-6 py-3 text-sm font-semibold text-white hover:bg-[#541421]"
            >
              <span>Request Stay Options in {dest.name}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-2xl border border-[#DFD3BF] shadow-sm">
            <ArchitecturalPlate
              imageUrl={dest.approvedImageUrl}
              alt={dest.imageAlt || `${dest.name} temple destination`}
              title={dest.name}
              subtitle={dest.stateOrCountry}
              motif={dest.architecturalMotif}
              aspectClass="aspect-[4/3]"
              priority
              badge={dest.regionGroup}
            />
          </div>
        </div>
      </section>

      {/* Published Hotel Inventory or Empty State */}
      <section className="mt-14">
        <div className="flex flex-col justify-between gap-2 border-b border-[#DFD3BF] pb-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A8793C]">
              Stay Inventory
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold text-[#241B18]">
              {destHotels.length > 0
                ? `Approved Properties in ${dest.name}`
                : `Request Stay Options in ${dest.name}`}
            </h2>
          </div>
          {destHotels.length > 0 ? (
            <p className="text-xs text-[#5A4B44]">
              All stay enquiries are confirmed by our team prior to booking.
            </p>
          ) : null}
        </div>

        {showHotelFilters ? (
          <div className="mt-6 grid gap-4 rounded-2xl border border-[#DFD3BF] bg-white p-5 sm:grid-cols-3">
            {propertyTypes.length > 1 ? (
              <div>
                <label
                  htmlFor="hotel-type-filter"
                  className="block text-xs font-medium uppercase tracking-wider text-[#5A4B44]"
                >
                  Property Type
                </label>
                <select
                  id="hotel-type-filter"
                  value={propertyTypeFilter}
                  onChange={(e) => setPropertyTypeFilter(e.target.value)}
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[#DFD3BF] bg-[#FBF7EF] px-3 text-sm"
                >
                  <option value="">All Property Types</option>
                  {propertyTypes.map((pt) => (
                    <option key={pt} value={pt}>
                      {pt}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            {amenities.length > 0 ? (
              <div>
                <label
                  htmlFor="hotel-amenity-filter"
                  className="block text-xs font-medium uppercase tracking-wider text-[#5A4B44]"
                >
                  Amenity
                </label>
                <select
                  id="hotel-amenity-filter"
                  value={amenityFilter}
                  onChange={(e) => setAmenityFilter(e.target.value)}
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[#DFD3BF] bg-[#FBF7EF] px-3 text-sm"
                >
                  <option value="">All Amenities</option>
                  {amenities.map((am) => (
                    <option key={am} value={am}>
                      {am}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            {areas.length > 1 ? (
              <div>
                <label
                  htmlFor="hotel-area-filter"
                  className="block text-xs font-medium uppercase tracking-wider text-[#5A4B44]"
                >
                  City / Pilgrimage Area
                </label>
                <select
                  id="hotel-area-filter"
                  value={areaFilter}
                  onChange={(e) => setAreaFilter(e.target.value)}
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[#DFD3BF] bg-[#FBF7EF] px-3 text-sm"
                >
                  <option value="">All Areas</option>
                  {areas.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
          </div>
        ) : null}

        {destHotels.length > 0 ? (
          filteredHotels.length > 0 ? (
            <div className="mt-8 space-y-10">
              {groupedHotels.map((group) => (
                <div key={group.area || "all"}>
                  {group.area ? (
                    <h3 className="mb-4 flex items-center gap-2 font-display text-2xl font-bold text-[#701D2D]">
                      <MapPin className="h-5 w-5 text-[#A8793C]" aria-hidden="true" />
                      <span>{group.area}</span>
                    </h3>
                  ) : null}
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {group.items.map((hotel) => (
                      <article
                        key={hotel.id}
                        className="surface-card flex flex-col overflow-hidden rounded-2xl"
                      >
                        <ArchitecturalPlate
                          imageUrl={hotel.approvedImages[0]?.url}
                          alt={hotel.approvedImages[0]?.alt || hotel.name}
                          title={hotel.name}
                          subtitle={hotel.cityOrArea || dest.name}
                          motif={dest.architecturalMotif}
                          badge={hotel.propertyType}
                        />
                        <div className="flex flex-1 flex-col justify-between p-5">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <h4 className="font-display text-2xl font-bold text-[#241B18]">
                                <Link
                                  to={`/best-hotels/${dest.slug}/${hotel.slug}`}
                                  className="hover:text-[#701D2D]"
                                >
                                  {hotel.name}
                                </Link>
                              </h4>
                              {hotel.approvedRating !== null ? (
                                <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#FBF7EF] px-2 py-0.5 text-xs font-semibold text-[#701D2D] border border-[#DFD3BF]">
                                  <Star className="h-3 w-3 fill-[#A8793C] text-[#A8793C]" aria-hidden="true" />
                                  {hotel.approvedRating}
                                </span>
                              ) : null}
                            </div>

                            {hotel.distanceToTemple ? (
                              <p className="mt-1.5 text-xs font-medium text-[#701D2D]">
                                {hotel.distanceToTemple}
                              </p>
                            ) : null}

                            <p className="mt-2 line-clamp-2 text-sm text-[#5A4B44]">
                              {hotel.overview}
                            </p>

                            {hotel.amenities.length > 0 ? (
                              <div className="mt-3 flex flex-wrap gap-1.5">
                                {hotel.amenities.slice(0, 3).map((am) => (
                                  <span
                                    key={am}
                                    className="rounded-md border border-[#DFD3BF] bg-[#FBF7EF] px-2 py-0.5 text-[11px] text-[#5A4B44]"
                                  >
                                    {am}
                                  </span>
                                ))}
                              </div>
                            ) : null}
                          </div>

                          <div className="mt-5 flex items-center justify-between border-t border-[#EAE0CE] pt-4">
                            <span className="text-sm font-semibold text-[#701D2D]">
                              {hotel.startingPriceInr !== null
                                ? `From ₹${hotel.startingPriceInr.toLocaleString("en-IN")}`
                                : "Request current rates"}
                            </span>
                            <Link
                              to={`/best-hotels/${dest.slug}/${hotel.slug}`}
                              className="inline-flex min-h-[40px] items-center rounded-lg bg-[#701D2D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#541421]"
                            >
                              View Stay
                            </Link>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="surface-card mt-6 rounded-2xl p-6 text-center">
              <p className="text-sm text-[#5A4B44]">
                No hotels match the selected filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setPropertyTypeFilter("");
                  setAmenityFilter("");
                  setAreaFilter("");
                }}
                className="mt-3 rounded-lg border border-[#DFD3BF] bg-white px-4 py-2 text-xs font-semibold text-[#701D2D]"
              >
                Reset Hotel Filters
              </button>
            </div>
          )
        ) : (
          <div className="surface-card mt-6 rounded-2xl p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <Building2
                className="mt-1 h-6 w-6 shrink-0 text-[#A8793C]"
                aria-hidden="true"
              />
              <div>
                <h3 className="font-display text-2xl font-bold text-[#241B18]">
                  Request stay options in {dest.name}
                </h3>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#5A4B44]">
                  Individual hotel profiles for {dest.name} are published once
                  partner rates, accessibility details, and approved property photos
                  are verified. Share your check-in dates, room count, and elder
                  access needs below—our team arranges vetted family stays directly.
                </p>
                <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#241B18]">
                  <li className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#701D2D]" aria-hidden="true" />
                    <span>No unverified rates or surprise charges</span>
                  </li>
                  <li className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#701D2D]" aria-hidden="true" />
                    <span>Rooms requested near key temple access points</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Prefilled Destination Stay Enquiry Form */}
      <section id="request-stay-options" className="mt-14">
        <EnquiryForm
          defaultEnquiryType="hotel-stay"
          lockEnquiryType
          prefilledDestinationSlug={dest.slug}
          prefilledTargetLabel={`Stay Options in ${dest.name}`}
          heading={`Request Stay Options in ${dest.name}`}
          subheading="Booking requests remain enquiries until the Temple India team confirms live room availability and tariff terms."
          ctaLabel="Review Stay Request"
        />
      </section>

      {/* Related Tours & Nearby Destinations */}
      {relatedTours.length > 0 || nearbyDestinations.length > 0 ? (
        <section className="mt-16 border-t border-[#DFD3BF] pt-12">
          {relatedTours.length > 0 ? (
            <div className="mb-10">
              <h2 className="font-display text-3xl font-bold text-[#241B18]">
                Pilgrimage Tours Including {dest.name}
              </h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {relatedTours.map((tour) => (
                  <Link
                    key={tour.slug}
                    to={`/pilgrimage-tours/${tour.slug}`}
                    className="surface-card rounded-xl p-5 hover:border-[#A8793C]"
                  >
                    <h3 className="font-display text-2xl font-bold text-[#241B18]">
                      {tour.title}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#A8793C]">
                      {tour.durationLabel} · {tour.transportType}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          ) : null}

          {nearbyDestinations.length > 0 ? (
            <div>
              <h2 className="font-display text-3xl font-bold text-[#241B18]">
                Nearby Sacred Destinations
              </h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {nearbyDestinations.map((nd) => (
                  <Link
                    key={nd.slug}
                    to={`/best-hotels/${nd.slug}`}
                    className="surface-card group rounded-xl p-5 hover:border-[#A8793C]"
                  >
                    <h3 className="font-display text-2xl font-bold text-[#241B18] group-hover:text-[#701D2D]">
                      {nd.name}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#A8793C]">
                      {nd.stateOrCountry}
                    </p>
                    <p className="mt-2 text-sm text-[#5A4B44]">{nd.tagline}</p>
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
