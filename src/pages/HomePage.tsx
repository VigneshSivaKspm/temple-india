import { Link } from "react-router-dom";
import {
  ArrowRight,
  Building2,
  Compass,
  Flame,
  MapPin,
  Phone,
  Sparkles,
} from "lucide-react";
import { useCatalog } from "../context/CatalogContext.tsx";
import { ArchitecturalPlate } from "../components/ArchitecturalPlate.tsx";
import { DestinationSearch } from "../components/DestinationSearch.tsx";
import { EnquiryForm } from "../components/EnquiryForm.tsx";
import { formatTelHref } from "../components/Layout.tsx";

const SERVICE_CARDS = [
  {
    title: "Pilgrimage Tours",
    description:
      "Multi-temple circuits and senior-paced journeys across India and Nepal with transparent schedules.",
    to: "/pilgrimage-tours",
    cta: "Explore Tours",
    icon: Compass,
  },
  {
    title: "Best Hotels",
    description:
      "Verified stays near sacred shrines across 27 pilgrimage destinations, tailored for families and elders.",
    to: "/best-hotels",
    cta: "Browse 27 Destinations",
    icon: Building2,
  },
  {
    title: "Astrologers",
    description:
      "Thoughtful online or in-person Jyotish consultations for horoscope guidance and auspicious timings.",
    to: "/astrologers",
    cta: "Request Consultation",
    icon: Sparkles,
  },
  {
    title: "Homam & Pooja Service",
    description:
      "Check date availability for traditional Homam, Pooja, and Sankalpam ceremonies at temples or home.",
    to: "/homam-pooja-services",
    cta: "View Services",
    icon: Flame,
  },
];

export function HomePage() {
  const { catalog } = useCatalog();
  const { settings, destinations, tours } = catalog;

  const featuredTours = tours.slice(0, 3);
  const featuredDestinations = destinations
    .filter((d) => d.featuredOnHome)
    .slice(0, 8);

  return (
    <div>
      {/* Full-width atmospheric amber-dawn gopuram hero */}
      <section className="relative isolate overflow-hidden bg-[#241B18] text-white">
        <img
          src={settings.heroImageUrl}
          alt="Ancient granite temple gopuram in warm amber dawn light"
          width={1600}
          height={900}
          fetchPriority="high"
          decoding="sync"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        />
        <div
          className="absolute inset-0 -z-10 bg-gradient-to-r from-[#241B18]/92 via-[#241B18]/75 to-[#701D2D]/35"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 -z-10 bg-gradient-to-t from-[#241B18]/75 via-transparent to-[#241B18]/30"
          aria-hidden="true"
        />

        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#C69C63]/45 bg-[#241B18]/65 px-3.5 py-1 text-xs font-medium uppercase tracking-[0.18em] text-[#E6C799]">
              {settings.siteDomain} · Sacred Travel Assistance
            </p>
            <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.08] text-[#FBF7EF] sm:text-5xl lg:text-6xl">
              {settings.heroHeadline}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#EAE0CE] sm:text-lg">
              {settings.heroSubheadline}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link
                to="/pilgrimage-tours"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-[#701D2D] px-6 py-3 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#8D2A3D]"
              >
                <span>Explore Pilgrimage Tours</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/best-hotels"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-[#FBF7EF]/60 bg-[#241B18]/50 px-6 py-3 text-sm font-semibold text-[#FBF7EF] backdrop-blur-xs transition-colors hover:bg-[#FBF7EF] hover:text-[#241B18]"
              >
                <span>Find a Temple Stay</span>
              </Link>
            </div>

            {/* Destination search handling alternate spellings */}
            <div className="mt-8 max-w-xl">
              <p className="mb-2 text-xs font-medium uppercase tracking-[0.15em] text-[#E6C799]">
                Quick Destination Lookup (27 Sacred Destinations)
              </p>
              <DestinationSearch variant="hero" />
              <p className="mt-2 text-xs text-[#D5C6B4]">
                Try alternate spellings like{" "}
                <Link
                  to="/best-hotels/pillayarpatti"
                  className="underline decoration-[#A8793C] underline-offset-2 hover:text-white"
                >
                  Pillayar Patti
                </Link>
                ,{" "}
                <Link
                  to="/best-hotels/tirupati"
                  className="underline decoration-[#A8793C] underline-offset-2 hover:text-white"
                >
                  Tirupathi
                </Link>
                ,{" "}
                <Link
                  to="/best-hotels/guruvayoor"
                  className="underline decoration-[#A8793C] underline-offset-2 hover:text-white"
                >
                  Guruvayur
                </Link>
                , or{" "}
                <Link
                  to="/best-hotels/gujarat"
                  className="underline decoration-[#A8793C] underline-offset-2 hover:text-white"
                >
                  Gujrat
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Four Core Services */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A8793C]">
            How Temple India Helps
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-[#241B18] sm:text-4xl">
            Four pillars for an unhurried sacred journey
          </h2>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.to}
                to={card.to}
                className="group surface-card flex flex-col justify-between rounded-2xl p-6 transition-all hover:border-[#A8793C] hover:shadow-md"
              >
                <div>
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#DFD3BF] bg-[#FBF7EF] text-[#701D2D] transition-colors group-hover:bg-[#701D2D] group-hover:text-white">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-semibold text-[#241B18]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5A4B44]">
                    {card.description}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#701D2D]">
                  <span>{card.cta}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Pilgrimage Tours (populated strictly from published listings) */}
      <section className="border-y border-[#DFD3BF] bg-white/75 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A8793C]">
                Pilgrimage Tours
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-[#241B18] sm:text-4xl">
                {featuredTours.length > 0
                  ? "Featured Pilgrimage Circuits"
                  : "Custom & Guided Pilgrimage Circuits"}
              </h2>
            </div>
            <Link
              to="/pilgrimage-tours"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#701D2D] hover:underline underline-offset-4"
            >
              <span>Explore Pilgrimage Tours</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {featuredTours.length > 0 ? (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredTours.map((tour) => (
                <article
                  key={tour.id}
                  className="group surface-card flex flex-col overflow-hidden rounded-2xl"
                >
                  <ArchitecturalPlate
                    imageUrl={tour.galleryImages[0]?.url}
                    alt={tour.galleryImages[0]?.alt}
                    title={tour.title}
                    subtitle={`${tour.durationLabel} · ${tour.transportType}`}
                    badge={tour.departureCities[0] ? `From ${tour.departureCities[0]}` : null}
                  />
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <h3 className="font-display text-2xl font-semibold text-[#241B18]">
                        {tour.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#5A4B44]">
                        {tour.summary}
                      </p>
                      <p className="mt-3 text-sm font-semibold text-[#701D2D]">
                        {tour.startingPriceInr !== null
                          ? `Starting from INR ${tour.startingPriceInr.toLocaleString("en-IN")}`
                          : "Request itinerary and pricing"}
                      </p>
                    </div>
                    <div className="mt-5 flex items-center gap-3 pt-2">
                      <Link
                        to={`/pilgrimage-tours/${tour.slug}`}
                        className="inline-flex min-h-[42px] flex-1 items-center justify-center rounded-lg bg-[#701D2D] px-4 py-2 text-sm font-medium text-white hover:bg-[#541421]"
                      >
                        View Tour
                      </Link>
                      <Link
                        to={`/pilgrimage-tours/${tour.slug}#enquire`}
                        className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[#DFD3BF] px-4 py-2 text-sm font-medium text-[#241B18] hover:border-[#A8793C]"
                      >
                        Enquire
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-[#DFD3BF] bg-[#FBF7EF] p-6 sm:p-8">
              <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
                <div className="max-w-2xl">
                  <p className="text-sm font-semibold text-[#701D2D]">
                    Tailored Family &amp; Senior Pilgrimages
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#5A4B44]">
                    Published group tour dates are added once departure calendars and
                    darshan schedules are finalised. In the meantime, our team coordinates
                    custom multi-temple itineraries from your departure city—combining
                    suitable transport, verified stays, and unhurried darshan pacing.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link
                    to="/pilgrimage-tours"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#701D2D] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#541421]"
                  >
                    Request Itinerary &amp; Pricing
                  </Link>
                  <a
                    href={formatTelHref(settings.primaryPhone)}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#DFD3BF] bg-white px-5 py-2.5 text-sm font-medium text-[#241B18] hover:border-[#A8793C]"
                  >
                    <Phone className="h-4 w-4 text-[#701D2D]" aria-hidden="true" />
                    <span>{settings.primaryPhone}</span>
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Featured Hotel Destinations */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A8793C]">
              Temple Stays &amp; Sacred Towns
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-[#241B18] sm:text-4xl">
              Featured Hotel Destinations
            </h2>
          </div>
          <Link
            to="/best-hotels"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#701D2D] hover:underline underline-offset-4"
          >
            <span>Explore All 27 Destinations</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredDestinations.map((dest) => (
            <Link
              key={dest.slug}
              to={`/best-hotels/${dest.slug}`}
              className="group surface-card flex flex-col overflow-hidden rounded-2xl transition-all hover:border-[#A8793C] hover:shadow-md"
            >
              <ArchitecturalPlate
                imageUrl={dest.approvedImageUrl}
                alt={dest.imageAlt}
                title={dest.name}
                subtitle={dest.stateOrCountry}
                motif={dest.architecturalMotif}
                aspectClass="aspect-[16/10]"
              />
              <div className="flex flex-1 flex-col justify-between p-5">
                <p className="text-sm leading-relaxed text-[#5A4B44]">
                  {dest.tagline}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#701D2D]">
                  <MapPin className="h-3.5 w-3.5 text-[#A8793C]" aria-hidden="true" />
                  <span>View Stay Options</span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Compact 3-Step Trip Planning Section */}
      <section className="border-y border-[#DFD3BF] bg-[#F3EBDD]/65 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A8793C]">
              Simple Process
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-[#241B18] sm:text-4xl">
              How pilgrimage planning works with us
            </h2>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Choose Your Sacred Destination",
                body: "Browse our 27 temple destinations across India and Nepal, or search by common spelling to explore stay guidance and nearby circuits.",
              },
              {
                step: "02",
                title: "Share Dates & Family Needs",
                body: "Tell us your preferred travel window, senior mobility considerations, room count, or ritual and astrology requirements.",
              },
              {
                step: "03",
                title: "Receive Team Confirmation",
                body: "Our coordination desk reviews real availability, hotel rates, and schedule details, confirming arrangements before anything is finalised.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="surface-card rounded-2xl p-6"
              >
                <span className="font-display text-3xl font-bold text-[#A8793C]">
                  {item.step}
                </span>
                <h3 className="mt-3 font-display text-2xl font-semibold text-[#241B18]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5A4B44]">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Optional Approved Trust Stats / Testimonials / Partners (shown ONLY if supplied in CMS) */}
      {settings.approvedTrustStats.length > 0 ||
      settings.approvedTestimonials.length > 0 ||
      settings.approvedPartners.length > 0 ? (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-10">
          {settings.approvedTrustStats.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-3">
              {settings.approvedTrustStats.map((stat, idx) => (
                <div key={idx} className="surface-card rounded-2xl p-6 text-center">
                  <div className="font-display text-4xl font-bold text-[#701D2D]">
                    {stat.value}
                  </div>
                  <div className="mt-1 text-sm text-[#5A4B44]">{stat.label}</div>
                </div>
              ))}
            </div>
          ) : null}

          {settings.approvedTestimonials.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-3">
              {settings.approvedTestimonials.map((t, idx) => (
                <blockquote key={idx} className="surface-card rounded-2xl p-6">
                  <p className="text-sm italic leading-relaxed text-[#241B18]">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <footer className="mt-4 text-xs font-semibold text-[#701D2D]">
                    {t.author}
                    {t.context ? (
                      <span className="font-normal text-[#5A4B44]"> · {t.context}</span>
                    ) : null}
                  </footer>
                </blockquote>
              ))}
            </div>
          ) : null}

          {settings.approvedPartners.length > 0 ? (
            <div className="flex flex-wrap items-center justify-center gap-8 border-t border-[#DFD3BF] pt-8">
              {settings.approvedPartners.map((partner, idx) => (
                <div key={idx} className="flex items-center gap-2 text-sm font-medium text-[#5A4B44]">
                  {partner.logoUrl ? (
                    <img
                      src={partner.logoUrl}
                      alt={partner.name}
                      className="h-8 w-auto object-contain"
                      loading="lazy"
                    />
                  ) : null}
                  <span>{partner.name}</span>
                </div>
              ))}
            </div>
          ) : null}
        </section>
      ) : null}

      {/* Closing Plan My Pilgrimage Section */}
      <section
        id="plan-my-pilgrimage"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <div className="temple-arch-top border border-[#DFD3BF] bg-white p-7 sm:p-9">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A8793C]">
                Plan My Pilgrimage
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-[#241B18] sm:text-4xl">
                Speak with a team that plans around darshan and family comfort.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#5A4B44]">
                Whether you are organising a senior citizen yatra, looking for a calm
                stay near the temple gopuram, requesting an astrology slot, or checking
                Homam date availability, we help coordinate every practical detail.
              </p>

              <div className="mt-6 border-t border-[#DFD3BF] pt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5A4B44]">
                  Direct Pilgrim Helpline
                </p>
                <a
                  href={formatTelHref(settings.primaryPhone)}
                  className="mt-2 inline-flex items-center gap-2 font-display text-2xl font-bold text-[#701D2D] hover:underline"
                >
                  <Phone className="h-5 w-5 text-[#A8793C]" aria-hidden="true" />
                  <span>{settings.primaryPhone}</span>
                </a>
                <p className="mt-1 text-xs text-[#5A4B44]">
                  Tap to call directly · {settings.siteDomain}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <EnquiryForm
              defaultEnquiryType="general"
              heading="Plan My Pilgrimage"
              subheading="Tell us where you wish to travel and who is travelling. You can review your enquiry before submitting."
              ctaLabel="Review & Plan Pilgrimage"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
