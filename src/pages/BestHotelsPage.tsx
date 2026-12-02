import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, MapPin } from "lucide-react";
import { useCatalog } from "../context/CatalogContext.tsx";
import { Breadcrumbs } from "../components/Breadcrumbs.tsx";
import { DestinationSearch } from "../components/DestinationSearch.tsx";
import { ArchitecturalPlate } from "../components/ArchitecturalPlate.tsx";
import { searchDestinations } from "../lib/search.ts";

export function BestHotelsPage() {
  const { catalog } = useCatalog();
  const { destinations, hotels } = catalog;
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQ = searchParams.get("q") || "";
  const [query, setQuery] = useState(initialQ);
  const [selectedRegion, setSelectedRegion] = useState<string>("All");

  const regionTabs = useMemo(() => {
    const counts = new Map<string, number>();
    for (const d of destinations) {
      counts.set(d.regionGroup, (counts.get(d.regionGroup) || 0) + 1);
    }
    return [
      { label: "All", count: destinations.length },
      ...Array.from(counts.entries()).map(([label, count]) => ({ label, count })),
    ];
  }, [destinations]);

  const hotelCountByDest = useMemo(() => {
    const map = new Map<string, number>();
    for (const h of hotels) {
      map.set(h.destinationSlug, (map.get(h.destinationSlug) || 0) + 1);
    }
    return map;
  }, [hotels]);

  const filteredDestinations = useMemo(() => {
    const searched = searchDestinations(destinations, query).map(
      (m) => m.destination
    );
    if (selectedRegion === "All") return searched;
    return searched.filter((d) => d.regionGroup === selectedRegion);
  }, [destinations, query, selectedRegion]);

  const handleQueryChange = (next: string) => {
    setQuery(next);
    if (next.trim()) {
      setSearchParams({ q: next }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Best Hotels", path: "/best-hotels" },
        ]}
      />

      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A8793C]">
          Destination-First Temple Stays
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold text-[#241B18] sm:text-5xl">
          Best Hotels Near Sacred Temples
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#5A4B44]">
          Explore accommodation options and local stay guidance across all{" "}
          {destinations.length} pilgrimage destinations in India and Nepal. Search
          even by alternate spellings such as Pillayar Patti, Tirupathi, Guruvayur,
          or Gujrat.
        </p>
      </header>

      {/* Search & Geographic Filters */}
      <section className="mt-8 space-y-4 rounded-2xl border border-[#DFD3BF] bg-white p-5 shadow-xs">
        <DestinationSearch
          variant="directory"
          value={query}
          onValueChange={handleQueryChange}
          placeholder="Search any of 27 destinations (e.g. Pillayar Patti, Tirupathi, Guruvayur, Gujrat)..."
        />

        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Filter destinations by region"
        >
          {regionTabs.map((tab) => {
            const active = selectedRegion === tab.label;
            return (
              <button
                key={tab.label}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedRegion(tab.label)}
                className={`min-h-[40px] rounded-full border px-4 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-[#701D2D] bg-[#701D2D] text-white"
                    : "border-[#DFD3BF] bg-[#FBF7EF] text-[#241B18] hover:border-[#A8793C]"
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            );
          })}
        </div>
      </section>

      {/* Destination Grid */}
      {filteredDestinations.length > 0 ? (
        <section
          aria-label="Pilgrimage Destinations"
          className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filteredDestinations.map((dest) => {
            const hotelCount = hotelCountByDest.get(dest.slug) || 0;
            return (
              <Link
                key={dest.slug}
                to={`/best-hotels/${dest.slug}`}
                className="surface-card group flex flex-col overflow-hidden rounded-2xl transition-all hover:border-[#A8793C] hover:shadow-md"
              >
                <ArchitecturalPlate
                  imageUrl={dest.approvedImageUrl}
                  alt={dest.imageAlt || `${dest.name} temple stays`}
                  title={dest.name}
                  subtitle={dest.stateOrCountry}
                  motif={dest.architecturalMotif}
                  badge={
                    dest.isRegional ? "Regional Destination" : dest.regionGroup
                  }
                />
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h2 className="font-display text-2xl font-bold text-[#241B18] group-hover:text-[#701D2D]">
                        {dest.name}
                      </h2>
                      {dest.tamilName ? (
                        <span className="font-tamil text-xs text-[#701D2D]">
                          {dest.tamilName}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm text-[#5A4B44]">
                      {dest.tagline}
                    </p>
                    {dest.isRegional && dest.subAreas.length > 0 ? (
                      <p className="mt-2.5 flex items-start gap-1.5 text-xs text-[#5A4B44]">
                        <MapPin
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A8793C]"
                          aria-hidden="true"
                        />
                        <span>Areas: {dest.subAreas.join(", ")}</span>
                      </p>
                    ) : null}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#EAE0CE] pt-3.5 text-xs">
                    <span className="font-medium text-[#5A4B44]">
                      {hotelCount > 0
                        ? `${hotelCount} published ${
                            hotelCount === 1 ? "property" : "properties"
                          }`
                        : "Stay options on request"}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#701D2D]">
                      <span>Explore</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </section>
      ) : (
        <div className="surface-card mt-8 rounded-2xl p-8 text-center">
          <h2 className="font-display text-2xl font-bold text-[#241B18]">
            No destinations matched “{query}”
          </h2>
          <p className="mt-2 text-sm text-[#5A4B44]">
            Try clearing your search or region filter to view all{" "}
            {destinations.length} destinations, or enquire directly for custom
            temple stays anywhere in India.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                handleQueryChange("");
                setSelectedRegion("All");
              }}
              className="min-h-[42px] rounded-lg border border-[#DFD3BF] bg-white px-4 py-2 text-sm font-medium text-[#701D2D]"
            >
              Show All {destinations.length} Destinations
            </button>
            <Link
              to="/contact"
              className="inline-flex min-h-[42px] items-center rounded-lg bg-[#701D2D] px-5 py-2 text-sm font-semibold text-white"
            >
              Request Custom Stay
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
