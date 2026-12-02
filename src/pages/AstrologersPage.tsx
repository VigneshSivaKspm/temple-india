import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Clock, Globe, Languages, Search, Sparkles } from "lucide-react";
import { useCatalog } from "../context/CatalogContext.tsx";
import { Breadcrumbs } from "../components/Breadcrumbs.tsx";
import { ArchitecturalPlate } from "../components/ArchitecturalPlate.tsx";
import { EnquiryForm } from "../components/EnquiryForm.tsx";
import { resolveRouteSeo } from "../lib/seo.ts";

export function AstrologersPage() {
  const { catalog } = useCatalog();
  const seo = resolveRouteSeo(
    "/astrologers",
    catalog,
    `https://${catalog.settings.siteDomain}`
  );

  const [query, setQuery] = useState("");
  const [selectedSpec, setSelectedSpec] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("");
  const [selectedMode, setSelectedMode] = useState("");

  const published = catalog.astrologers;

  const specOptions = useMemo(() => {
    const s = new Set<string>();
    published.forEach((a) => a.specialisations.forEach((sp) => s.add(sp)));
    return Array.from(s).sort();
  }, [published]);

  const langOptions = useMemo(() => {
    const s = new Set<string>();
    published.forEach((a) => a.languages.forEach((l) => s.add(l)));
    return Array.from(s).sort();
  }, [published]);

  const modeOptions = useMemo(() => {
    const s = new Set<string>();
    published.forEach((a) => a.consultationModes.forEach((m) => s.add(m)));
    return Array.from(s).sort();
  }, [published]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return published.filter((a) => {
      if (q) {
        const hay = `${a.displayName} ${a.biography} ${a.specialisations.join(" ")} ${a.languages.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (selectedSpec && !a.specialisations.includes(selectedSpec)) return false;
      if (selectedLanguage && !a.languages.includes(selectedLanguage)) return false;
      if (selectedMode && !a.consultationModes.includes(selectedMode)) return false;
      return true;
    });
  }, [published, query, selectedSpec, selectedLanguage, selectedMode]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={seo.breadcrumbs} />

      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A8793C]">
          Jyotish &amp; Muhurtham Guidance
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-[#241B18] sm:text-5xl">
          Astrologers &amp; Consultation Requests
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#5A4B44]">
          Request calm, respectful consultations for horoscope reading, auspicious
          travel or ceremony timing (Muhurtham), and traditional parihara guidance.
          Consultations focus on spiritual reflection rather than guaranteed outcomes.
        </p>
      </div>

      {published.length > 0 ? (
        <>
          <div className="mt-8 rounded-2xl border border-[#DFD3BF] bg-white p-4 sm:p-5">
            <div className="grid gap-3 md:grid-cols-4">
              <div>
                <label htmlFor="astro-search" className="sr-only">
                  Search astrologers
                </label>
                <div className="flex items-center rounded-lg border border-[#DFD3BF] bg-[#FBF7EF] px-3">
                  <Search className="h-4 w-4 text-[#A8793C]" aria-hidden="true" />
                  <input
                    id="astro-search"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search name or topic..."
                    className="min-h-[42px] w-full bg-transparent px-2.5 text-sm text-[#241B18] focus:outline-none"
                  />
                </div>
              </div>

              {specOptions.length > 0 ? (
                <select
                  aria-label="Filter by specialisation"
                  value={selectedSpec}
                  onChange={(e) => setSelectedSpec(e.target.value)}
                  className="min-h-[42px] rounded-lg border border-[#DFD3BF] bg-white px-3 text-sm text-[#241B18]"
                >
                  <option value="">All Specialisations</option>
                  {specOptions.map((sp) => (
                    <option key={sp} value={sp}>
                      {sp}
                    </option>
                  ))}
                </select>
              ) : null}

              {langOptions.length > 0 ? (
                <select
                  aria-label="Filter by language"
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  className="min-h-[42px] rounded-lg border border-[#DFD3BF] bg-white px-3 text-sm text-[#241B18]"
                >
                  <option value="">All Languages</option>
                  {langOptions.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              ) : null}

              {modeOptions.length > 0 ? (
                <select
                  aria-label="Filter by consultation mode"
                  value={selectedMode}
                  onChange={(e) => setSelectedMode(e.target.value)}
                  className="min-h-[42px] rounded-lg border border-[#DFD3BF] bg-white px-3 text-sm text-[#241B18]"
                >
                  <option value="">All Modes</option>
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
              {filtered.map((a) => (
                <article
                  key={a.id}
                  className="group surface-card flex flex-col overflow-hidden rounded-2xl"
                >
                  <ArchitecturalPlate
                    imageUrl={a.approvedImageUrl}
                    alt={a.imageAlt}
                    title={a.displayName}
                    subtitle={a.specialisations.join(" · ")}
                    motif="mandapam"
                    badge={a.consultationModes[0] || null}
                  />
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <h2 className="font-display text-2xl font-semibold text-[#241B18]">
                        {a.displayName}
                      </h2>
                      {a.tamilName ? (
                        <p className="font-tamil mt-1 text-xs text-[#5A4B44]">
                          {a.tamilName}
                        </p>
                      ) : null}
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#5A4B44]">
                        {a.biography}
                      </p>

                      <dl className="mt-4 space-y-1.5 text-xs text-[#5A4B44]">
                        {a.languages.length > 0 ? (
                          <div className="flex items-center gap-2">
                            <Languages className="h-3.5 w-3.5 text-[#A8793C]" aria-hidden="true" />
                            <span>Languages: {a.languages.join(", ")}</span>
                          </div>
                        ) : null}
                        {a.consultationModes.length > 0 ? (
                          <div className="flex items-center gap-2">
                            <Globe className="h-3.5 w-3.5 text-[#A8793C]" aria-hidden="true" />
                            <span>Modes: {a.consultationModes.join(", ")}</span>
                          </div>
                        ) : null}
                        <div className="flex items-center gap-2">
                          <Clock className="h-3.5 w-3.5 text-[#A8793C]" aria-hidden="true" />
                          <span>Duration: {a.durationLabel}</span>
                        </div>
                      </dl>

                      <p className="mt-3 text-sm font-semibold text-[#701D2D]">
                        {a.feeInr !== null
                          ? `INR ${a.feeInr.toLocaleString("en-IN")} per session`
                          : "Fee confirmed on request"}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center gap-3">
                      <Link
                        to={`/astrologers/${a.slug}`}
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-[#701D2D] px-4 py-2 text-sm font-medium text-white hover:bg-[#541421]"
                      >
                        View Profile
                      </Link>
                      <Link
                        to={`/astrologers/${a.slug}#request`}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#DFD3BF] px-4 py-2 text-sm font-medium text-[#241B18] hover:border-[#A8793C]"
                      >
                        Request
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-[#DFD3BF] bg-white p-8 text-center">
              <p className="font-display text-2xl font-semibold text-[#241B18]">
                No astrologer profiles match these filters
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedSpec("");
                  setSelectedLanguage("");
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
        /* Empty published state while astrologer profiles are awaiting verification */
        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <div className="surface-card rounded-2xl p-6 sm:p-7">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#DFD3BF] bg-[#FBF7EF] text-[#701D2D]">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-display text-3xl font-semibold text-[#241B18]">
                Request-based astrology appointments
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#5A4B44]">
                Individual astrologer biographies and credentials appear here only
                after verification and approval. You can submit a request right now
                with your preferred language, date, and topic—our desk matches your
                appointment availability and shares details before booking.
              </p>
              <p className="mt-3 rounded-lg border border-[#DFD3BF] bg-[#FBF7EF] p-3 text-xs text-[#5A4B44]">
                Note: Astrology consultations offer traditional cultural and
                scriptural guidance. Temple India makes no claims about guaranteed
                outcomes.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <EnquiryForm
              defaultEnquiryType="astrology"
              lockEnquiryType
              heading="Request Consultation"
              subheading="Share your preferred date, mode, and consultation topic. Birth details are optional unless chart preparation is needed."
              ctaLabel="Review Consultation Request"
            />
          </div>
        </div>
      )}
    </div>
  );
}
