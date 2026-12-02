import { useParams } from "react-router-dom";
import { CheckCircle2, Clock, ExternalLink, MapPin, Star } from "lucide-react";
import { useCatalog } from "../context/CatalogContext.tsx";
import { Breadcrumbs } from "../components/Breadcrumbs.tsx";
import { ArchitecturalPlate } from "../components/ArchitecturalPlate.tsx";
import { EnquiryForm } from "../components/EnquiryForm.tsx";
import { NotFoundPage } from "./NotFoundPage.tsx";

export function HotelDetailPage() {
  const { destinationSlug, hotelSlug } = useParams();
  const { catalog } = useCatalog();
  const dest = catalog.destinations.find((d) => d.slug === destinationSlug);
  const hotel = catalog.hotels.find(
    (h) => h.destinationSlug === destinationSlug && h.slug === hotelSlug
  );

  if (!dest || !hotel) {
    return <NotFoundPage />;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Best Hotels", path: "/best-hotels" },
          { name: dest.name, path: `/best-hotels/${dest.slug}` },
          { name: hotel.name, path: `/best-hotels/${dest.slug}/${hotel.slug}` },
        ]}
      />

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-7 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[#A8793C]/40 bg-white px-3 py-1 text-xs font-medium text-[#701D2D]">
                {hotel.propertyType}
              </span>
              {hotel.cityOrArea ? (
                <span className="rounded-full border border-[#DFD3BF] bg-[#F3EBDD] px-3 py-1 text-xs font-medium text-[#241B18]">
                  {hotel.cityOrArea}, {dest.name}
                </span>
              ) : (
                <span className="rounded-full border border-[#DFD3BF] bg-[#F3EBDD] px-3 py-1 text-xs font-medium text-[#241B18]">
                  {dest.name}
                </span>
              )}
              {hotel.approvedRating !== null ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#DFD3BF] bg-white px-3 py-1 text-xs font-semibold text-[#701D2D]">
                  <Star className="h-3.5 w-3.5 fill-[#A8793C] text-[#A8793C]" aria-hidden="true" />
                  {hotel.approvedRating}
                </span>
              ) : null}
            </div>

            <h1 className="mt-3 font-display text-4xl font-bold text-[#241B18]">
              {hotel.name}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[#5A4B44]">
              {hotel.overview}
            </p>
          </div>

          <div className="space-y-3">
            <div className="overflow-hidden rounded-2xl border border-[#DFD3BF]">
              <ArchitecturalPlate
                imageUrl={hotel.approvedImages[0]?.url}
                alt={hotel.approvedImages[0]?.alt || hotel.name}
                title={hotel.name}
                subtitle={hotel.cityOrArea || dest.name}
                motif={dest.architecturalMotif}
                aspectClass="aspect-[16/9]"
                priority
              />
            </div>
            {hotel.approvedImages.length > 1 ? (
              <div className="grid grid-cols-3 gap-3">
                {hotel.approvedImages.slice(1, 4).map((img, idx) => (
                  <div
                    key={idx}
                    className="aspect-[4/3] overflow-hidden rounded-xl border border-[#DFD3BF] bg-[#EAE0CE]"
                  >
                    <img
                      src={img.url}
                      alt={img.alt || `${hotel.name} photo ${idx + 2}`}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          {/* Verified Distance, Map Link & Check-in Details */}
          <div className="surface-card grid gap-4 rounded-2xl p-6 sm:grid-cols-2">
            {hotel.distanceToTemple ? (
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#A8793C]" aria-hidden="true" />
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-[#5A4B44]">
                    Verified Temple Proximity
                  </h2>
                  <p className="mt-1 text-sm font-medium text-[#241B18]">
                    {hotel.distanceToTemple}
                    {hotel.verifiedTempleName
                      ? ` (${hotel.verifiedTempleName})`
                      : ""}
                  </p>
                </div>
              </div>
            ) : null}

            {hotel.checkInTime || hotel.checkOutTime ? (
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#A8793C]" aria-hidden="true" />
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-[#5A4B44]">
                    Check-in / Check-out
                  </h2>
                  <p className="mt-1 text-sm text-[#241B18]">
                    {hotel.checkInTime ? `Check-in: ${hotel.checkInTime}` : ""}
                    {hotel.checkInTime && hotel.checkOutTime ? " · " : ""}
                    {hotel.checkOutTime ? `Check-out: ${hotel.checkOutTime}` : ""}
                  </p>
                </div>
              </div>
            ) : null}

            {hotel.mapUrl ? (
              <div className="sm:col-span-2 border-t border-[#EAE0CE] pt-3">
                <a
                  href={hotel.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#701D2D] hover:underline"
                >
                  <span>View Verified Map Location</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            ) : null}
          </div>

          {/* Room Types */}
          {hotel.roomTypes.length > 0 ? (
            <section className="surface-card rounded-2xl p-6">
              <h2 className="font-display text-2xl font-bold text-[#241B18]">
                Room Categories
              </h2>
              <div className="mt-4 space-y-3">
                {hotel.roomTypes.map((room, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[#DFD3BF] bg-[#FBF7EF] p-4"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-semibold text-[#241B18]">{room.name}</h3>
                      <span className="text-xs font-medium text-[#701D2D]">
                        {room.occupancy}
                      </span>
                    </div>
                    {room.notes ? (
                      <p className="mt-1 text-xs text-[#5A4B44]">{room.notes}</p>
                    ) : null}
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {/* Amenities */}
          {hotel.amenities.length > 0 ? (
            <section className="surface-card rounded-2xl p-6">
              <h2 className="font-display text-2xl font-bold text-[#241B18]">
                Property Amenities
              </h2>
              <ul className="mt-4 grid gap-2.5 text-sm text-[#5A4B44] sm:grid-cols-2">
                {hotel.amenities.map((am) => (
                  <li key={am} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#701D2D]" aria-hidden="true" />
                    <span>{am}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <aside className="space-y-6 lg:col-span-5">
          <div className="surface-card rounded-2xl border-[#A8793C]/40 p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A8793C]">
              Tariff &amp; Booking Terms
            </p>
            <div className="mt-2 font-display text-3xl font-bold text-[#701D2D]">
              {hotel.startingPriceInr !== null
                ? `From ₹${hotel.startingPriceInr.toLocaleString("en-IN")} / night`
                : "Request current rates and availability"}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#5A4B44]">
              {hotel.pricingTerms ||
                "Booking requests are enquiries until the Temple India team confirms room availability and tariff terms."}
            </p>
          </div>

          <EnquiryForm
            defaultEnquiryType="hotel-stay"
            lockEnquiryType
            prefilledDestinationSlug={dest.slug}
            prefilledTargetSlug={hotel.slug}
            prefilledTargetLabel={hotel.name}
            heading={`Enquire for ${hotel.name}`}
            subheading="Specify your check-in/check-out dates, guest count, and room count."
            ctaLabel="Review Stay Enquiry"
          />
        </aside>
      </div>
    </div>
  );
}
