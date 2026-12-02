import { Link } from "react-router-dom";
import { ArrowRight, Compass, Building2, Sparkles, Flame, Phone } from "lucide-react";
import { useCatalog } from "../context/CatalogContext.tsx";
import { Breadcrumbs } from "../components/Breadcrumbs.tsx";
import { formatTelHref } from "../components/Layout.tsx";
import { resolveRouteSeo } from "../lib/seo.ts";

export function AboutPage() {
  const { catalog } = useCatalog();
  const { settings } = catalog;
  const seo = resolveRouteSeo("/about", catalog, `https://${settings.siteDomain}`);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={seo.breadcrumbs} />

      <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A8793C]">
            About {settings.siteName}
          </p>
          <h1 className="mt-2 font-display text-4xl font-semibold leading-tight text-[#241B18] sm:text-5xl">
            Calm, dependable coordination for sacred Indian pilgrimages.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#5A4B44]">
            Temple India helps families, senior travellers, and first-time pilgrims
            navigate practical travel logistics around revered temples without rushing
            or guesswork. From selecting a restful stay close to temple entrances to
            coordinating group circuits, astrology consultations, and traditional Homam
            &amp; Pooja requests, our focus is clarity before you leave home.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <Link
              to="/contact"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#701D2D] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#541421]"
            >
              <span>Talk to Temple India</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href={formatTelHref(settings.primaryPhone)}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-[#DFD3BF] bg-white px-5 py-2.5 text-sm font-medium text-[#241B18] hover:border-[#A8793C]"
            >
              <Phone className="h-4 w-4 text-[#701D2D]" aria-hidden="true" />
              <span>{settings.primaryPhone}</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-2xl border border-[#DFD3BF] shadow-md">
            <img
              src={settings.heroImageUrl}
              alt="Granite temple courtyard and gopuram at dawn"
              width={900}
              height={600}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Who We Serve & How Coordination Works */}
      <section className="mt-14 grid gap-6 md:grid-cols-3">
        {[
          {
            title: "Families & Multi-Generational Groups",
            text: "Balanced room arrangements, pure vegetarian meal awareness, and well-spaced temple stops so grandparents, parents, and children travel together comfortably.",
          },
          {
            title: "Senior Travellers",
            text: "Clear guidance on walking distances, lift availability, ground-floor stay requests, and gentle morning darshan scheduling.",
          },
          {
            title: "First-Time Pilgrims",
            text: "Step-by-step orientation across 27 destinations in Tamil Nadu, Andhra Pradesh, Karnataka, Kerala, North & West India, Odisha, and Nepal.",
          },
        ].map((card) => (
          <div key={card.title} className="surface-card rounded-2xl p-6">
            <h2 className="font-display text-2xl font-semibold text-[#241B18]">
              {card.title}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#5A4B44]">
              {card.text}
            </p>
          </div>
        ))}
      </section>

      {/* Approved History / Team / Business Details (only displayed when supplied in CMS) */}
      {(settings.aboutHistoryCopy ||
        settings.aboutTeamCopy ||
        settings.officeAddress) && (
        <section className="mt-12 grid gap-6 md:grid-cols-2">
          {settings.aboutHistoryCopy ? (
            <div className="surface-card rounded-2xl p-6">
              <h2 className="font-display text-2xl font-semibold text-[#241B18]">
                Our Journey
              </h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#5A4B44]">
                {settings.aboutHistoryCopy}
              </p>
            </div>
          ) : null}
          {settings.aboutTeamCopy ? (
            <div className="surface-card rounded-2xl p-6">
              <h2 className="font-display text-2xl font-semibold text-[#241B18]">
                Our Coordination Team
              </h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#5A4B44]">
                {settings.aboutTeamCopy}
              </p>
            </div>
          ) : null}
        </section>
      )}

      {/* Links to the Four Service Directories */}
      <section className="mt-14 border-t border-[#DFD3BF] pt-12">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A8793C]">
          Explore Directories
        </p>
        <h2 className="mt-2 font-display text-3xl font-semibold text-[#241B18]">
          All four Temple India services
        </h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Pilgrimage Tours",
              to: "/pilgrimage-tours",
              desc: "Curated circuits and custom multi-temple travel plans.",
              icon: Compass,
            },
            {
              label: "Best Hotels",
              to: "/best-hotels",
              desc: "27 sacred destinations with family and elder stay guidance.",
              icon: Building2,
            },
            {
              label: "Astrologers",
              to: "/astrologers",
              desc: "Request-based online and in-person Vedic consultations.",
              icon: Sparkles,
            },
            {
              label: "Homam & Pooja Service",
              to: "/homam-pooja-services",
              desc: "Check date availability for temple or home rituals.",
              icon: Flame,
            },
          ].map((dir) => {
            const Icon = dir.icon;
            return (
              <Link
                key={dir.to}
                to={dir.to}
                className="group surface-card rounded-2xl p-5 transition-all hover:border-[#A8793C]"
              >
                <Icon className="h-5 w-5 text-[#701D2D]" aria-hidden="true" />
                <h3 className="mt-3 font-display text-xl font-semibold text-[#241B18]">
                  {dir.label}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#5A4B44]">
                  {dir.desc}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#701D2D]">
                  <span>Open Directory</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
