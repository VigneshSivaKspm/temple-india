import { Link, useParams } from "react-router-dom";
import { Calendar, Check, Clock, MapPin, TrainFront, Utensils, BedDouble, XCircle } from "lucide-react";
import { useCatalog } from "../context/CatalogContext.tsx";
import { Breadcrumbs } from "../components/Breadcrumbs.tsx";
import { ArchitecturalPlate } from "../components/ArchitecturalPlate.tsx";
import { EnquiryForm } from "../components/EnquiryForm.tsx";
import { NotFoundPage } from "./NotFoundPage.tsx";
import { resolveRouteSeo } from "../lib/seo.ts";

export function TourDetailPage() {
  const { tourSlug } = useParams<{ tourSlug: string }>();
  const { catalog } = useCatalog();
  const tour = catalog.tours.find((t) => t.slug === tourSlug);

  if (!tour) {
    return <NotFoundPage />;
  }

  const seo = resolveRouteSeo(
    `/pilgrimage-tours/${tour.slug}`,
    catalog,
    `https://${catalog.settings.siteDomain}`
  );

  const linkedDestinations = catalog.destinations.filter((d) =>
    tour.destinationSlugs.includes(d.slug)
  );
  const relatedTours = catalog.tours
    .filter((t) => t.slug !== tour.slug)
    .slice(0, 2);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={seo.breadcrumbs} />

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Left detail column */}
        <div className="space-y-8 lg:col-span-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A8793C]">
              Pilgrimage Tour
            </p>
            <h1 className="mt-2 font-display text-4xl font-semibold text-[#241B18] sm:text-5xl">
              {tour.title}
            </h1>
            {tour.tamilTitle ? (
              <p className="font-tamil mt-1.5 text-base text-[#5A4B44]">
                {tour.tamilTitle}
              </p>
            ) : null}
            <p className="mt-4 text-base leading-relaxed text-[#5A4B44]">
              {tour.summary}
            </p>
          </div>

          {/* Gallery / Architectural plate */}
          <div className="overflow-hidden rounded-2xl border border-[#DFD3BF]">
            <ArchitecturalPlate
              imageUrl={tour.galleryImages[0]?.url}
              alt={tour.galleryImages[0]?.alt}
              title={tour.title}
              subtitle={tour.durationLabel}
              badge={tour.transportType}
              priority
            />
          </div>
          {tour.galleryImages.length > 1 ? (
            <div className="grid grid-cols-3 gap-3">
              {tour.galleryImages.slice(1, 4).map((img, i) => (
                <div
                  key={i}
                  className="overflow-hidden rounded-xl border border-[#DFD3BF] bg-[#EAE0CE]"
                >
                  <img
                    src={img.url}
                    alt={img.alt}
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover"
                  />
                </div>
              ))}
            </div>
          ) : null}

          {/* Key Tour Facts */}
          <div className="surface-card grid gap-4 rounded-2xl p-6 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 text-[#A8793C]" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5A4B44]">
                  Duration
                </p>
                <p className="mt-0.5 text-sm font-medium text-[#241B18]">
                  {tour.durationLabel}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <TrainFront className="mt-0.5 h-5 w-5 text-[#A8793C]" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5A4B44]">
                  Transport
                </p>
                <p className="mt-0.5 text-sm font-medium text-[#241B18]">
                  {tour.transportType}
                </p>
              </div>
            </div>
            {tour.departureCities.length > 0 ? (
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 text-[#A8793C]" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#5A4B44]">
                    Departure Cities
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-[#241B18]">
                    {tour.departureCities.join(", ")}
                  </p>
                </div>
              </div>
            ) : null}
            <div className="flex items-start gap-3">
              <Calendar className="mt-0.5 h-5 w-5 text-[#A8793C]" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5A4B44]">
                  Available Dates &amp; Schedule
                </p>
                <p className="mt-0.5 text-sm font-medium text-[#241B18]">
                  {tour.availableDates.length > 0
                    ? tour.availableDates.join(" · ")
                    : tour.recurringSchedule || "Schedule confirmed on enquiry"}
                </p>
              </div>
            </div>
            {tour.accommodationDetails ? (
              <div className="flex items-start gap-3">
                <BedDouble className="mt-0.5 h-5 w-5 text-[#A8793C]" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#5A4B44]">
                    Accommodation
                  </p>
                  <p className="mt-0.5 text-sm text-[#241B18]">
                    {tour.accommodationDetails}
                  </p>
                </div>
              </div>
            ) : null}
            {tour.mealDetails ? (
              <div className="flex items-start gap-3">
                <Utensils className="mt-0.5 h-5 w-5 text-[#A8793C]" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#5A4B44]">
                    Meals
                  </p>
                  <p className="mt-0.5 text-sm text-[#241B18]">
                    {tour.mealDetails}
                  </p>
                </div>
              </div>
            ) : null}
          </div>

          {/* Darshan terms ONLY displayed when explicitly confirmed */}
          {tour.darshanTerms ? (
            <div className="rounded-2xl border border-[#A8793C]/45 bg-white p-6">
              <h2 className="font-display text-2xl font-semibold text-[#701D2D]">
                Confirmed Darshan Arrangements
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#241B18]">
                {tour.darshanTerms}
              </p>
            </div>
          ) : null}

          {/* Day-by-Day Itinerary */}
          {tour.itinerary.length > 0 ? (
            <div>
              <h2 className="font-display text-3xl font-semibold text-[#241B18]">
                Day-by-Day Itinerary
              </h2>
              <div className="mt-4 space-y-4">
                {tour.itinerary.map((day) => (
                  <div
                    key={day.day}
                    className="surface-card rounded-2xl p-5"
                  >
                    <div className="flex items-baseline gap-3">
                      <span className="rounded-full bg-[#701D2D] px-3 py-0.5 text-xs font-semibold text-white">
                        Day {day.day}
                      </span>
                      <h3 className="font-display text-2xl font-semibold text-[#241B18]">
                        {day.title}
                      </h3>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#5A4B44]">
                      {day.description}
                    </p>
                    {day.templeStops.length > 0 ? (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {day.templeStops.map((stop) => (
                          <span
                            key={stop}
                            className="rounded-full border border-[#DFD3BF] bg-[#FBF7EF] px-2.5 py-0.5 text-xs font-medium text-[#701D2D]"
                          >
                            {stop}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* Inclusions & Exclusions */}
          {(tour.inclusions.length > 0 || tour.exclusions.length > 0) && (
            <div className="grid gap-6 sm:grid-cols-2">
              {tour.inclusions.length > 0 ? (
                <div className="surface-card rounded-2xl p-6">
                  <h2 className="font-display text-2xl font-semibold text-[#241B18]">
                    Inclusions
                  </h2>
                  <ul className="mt-3 space-y-2 text-sm text-[#5A4B44]">
                    {tour.inclusions.map((inc, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#2E6B42]"
                          aria-hidden="true"
                        />
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {tour.exclusions.length > 0 ? (
                <div className="surface-card rounded-2xl p-6">
                  <h2 className="font-display text-2xl font-semibold text-[#241B18]">
                    Exclusions
                  </h2>
                  <ul className="mt-3 space-y-2 text-sm text-[#5A4B44]">
                    {tour.exclusions.map((exc, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <XCircle
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#A8793C]"
                          aria-hidden="true"
                        />
                        <span>{exc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          )}

          {/* Pricing & Cancellation Terms */}
          <div className="surface-card rounded-2xl p-6">
            <h2 className="font-display text-2xl font-semibold text-[#241B18]">
              Pricing &amp; Terms
            </h2>
            <p className="mt-2 text-lg font-semibold text-[#701D2D]">
              {tour.startingPriceInr !== null
                ? `Starting from INR ${tour.startingPriceInr.toLocaleString("en-IN")}`
                : "Request itinerary and pricing"}
            </p>
            {tour.pricingTerms ? (
              <p className="mt-2 text-sm text-[#5A4B44]">{tour.pricingTerms}</p>
            ) : null}
            {tour.cancellationTerms ? (
              <p className="mt-2 text-xs text-[#5A4B44]">
                Cancellation Terms: {tour.cancellationTerms}
              </p>
            ) : null}
          </div>

          {/* Linked Hotel Destinations & Related Tours */}
          {linkedDestinations.length > 0 || relatedTours.length > 0 ? (
            <div className="space-y-4 border-t border-[#DFD3BF] pt-6">
              {linkedDestinations.length > 0 ? (
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#241B18]">
                    Destinations Covered in This Tour
                  </h2>
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    {linkedDestinations.map((d) => (
                      <Link
                        key={d.slug}
                        to={`/best-hotels/${d.slug}`}
                        className="rounded-lg border border-[#DFD3BF] bg-white px-3.5 py-2 text-sm font-medium text-[#701D2D] hover:border-[#A8793C]"
                      >
                        {d.name} Stays &amp; Guide &rarr;
                      </Link>
                    ))}
                  </div>
                </div>
              ) : null}

              {relatedTours.length > 0 ? (
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#241B18]">
                    Related Tours
                  </h2>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {relatedTours.map((rt) => (
                      <Link
                        key={rt.slug}
                        to={`/pilgrimage-tours/${rt.slug}`}
                        className="surface-card rounded-xl p-4 hover:border-[#A8793C]"
                      >
                        <p className="font-display text-xl font-semibold text-[#241B18]">
                          {rt.title}
                        </p>
                        <p className="mt-1 text-xs text-[#5A4B44]">
                          {rt.durationLabel} · {rt.transportType}
                        </p>
                      </Link>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Right sticky prefilled enquiry form */}
        <div id="enquire" className="lg:col-span-5">
          <div className="lg:sticky lg:top-24">
            <EnquiryForm
              defaultEnquiryType="pilgrimage-tour"
              lockEnquiryType
              prefilledTargetSlug={tour.slug}
              prefilledTargetLabel={tour.title}
              prefilledDestinationSlug={tour.destinationSlugs[0] || ""}
              heading="Enquire About This Tour"
              subheading="Your selected tour is prefilled below. Confirm preferred travel dates and traveller count."
              ctaLabel="Review Tour Enquiry"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
