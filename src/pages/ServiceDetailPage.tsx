import { useParams } from "react-router-dom";
import { Check, Clock, Flame, MapPin } from "lucide-react";
import { useCatalog } from "../context/CatalogContext.tsx";
import { Breadcrumbs } from "../components/Breadcrumbs.tsx";
import { ArchitecturalPlate } from "../components/ArchitecturalPlate.tsx";
import { EnquiryForm } from "../components/EnquiryForm.tsx";
import { NotFoundPage } from "./NotFoundPage.tsx";
import { resolveRouteSeo } from "../lib/seo.ts";

export function ServiceDetailPage() {
  const { serviceSlug } = useParams<{ serviceSlug: string }>();
  const { catalog } = useCatalog();
  const svc = catalog.services.find((s) => s.slug === serviceSlug);

  if (!svc) {
    return <NotFoundPage />;
  }

  const seo = resolveRouteSeo(
    `/homam-pooja-services/${svc.slug}`,
    catalog,
    `https://${catalog.settings.siteDomain}`
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={seo.breadcrumbs} />

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-[#DFD3BF]">
            <ArchitecturalPlate
              imageUrl={svc.approvedImageUrl}
              alt={svc.imageAlt}
              title={svc.title}
              subtitle={svc.serviceType}
              badge={svc.deliveryModes.join(" · ")}
              aspectClass="aspect-[16/9]"
              priority
            />
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A8793C]">
              {svc.serviceType}
            </p>
            <h1 className="mt-2 font-display text-4xl font-semibold text-[#241B18] sm:text-5xl">
              {svc.title}
            </h1>
            {svc.tamilTitle ? (
              <p className="font-tamil mt-1 text-base text-[#5A4B44]">
                {svc.tamilTitle}
              </p>
            ) : null}
            <p className="mt-4 text-base leading-relaxed text-[#5A4B44]">
              {svc.overview}
            </p>
          </div>

          <div className="surface-card space-y-5 rounded-2xl p-6">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#241B18]">
                Customary Purpose
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#5A4B44]">
                {svc.customaryPurpose}
              </p>
            </div>

            <div className="grid gap-4 border-t border-[#DFD3BF] pt-4 sm:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 text-[#A8793C]" aria-hidden="true" />
                <div className="text-sm">
                  <p className="font-semibold text-[#241B18]">Estimated Duration</p>
                  <p className="text-[#5A4B44]">{svc.estimatedDuration}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 text-[#A8793C]" aria-hidden="true" />
                <div className="text-sm">
                  <p className="font-semibold text-[#241B18]">Available Locations</p>
                  <p className="text-[#5A4B44]">{svc.availableLocations.join(", ")}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 sm:col-span-2">
                <Flame className="mt-0.5 h-4 w-4 text-[#A8793C]" aria-hidden="true" />
                <div className="text-sm">
                  <p className="font-semibold text-[#241B18]">Delivery Modes</p>
                  <p className="text-[#5A4B44]">{svc.deliveryModes.join(", ")}</p>
                </div>
              </div>
            </div>

            <div className="border-t border-[#DFD3BF] pt-4">
              <h2 className="font-display text-2xl font-semibold text-[#241B18]">
                Preparation Guidance
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#5A4B44]">
                {svc.preparationGuidance}
              </p>
            </div>

            {svc.materialsIncluded.length > 0 ? (
              <div className="border-t border-[#DFD3BF] pt-4">
                <h2 className="font-display text-2xl font-semibold text-[#241B18]">
                  Materials Included
                </h2>
                <ul className="mt-2.5 space-y-2 text-sm text-[#5A4B44]">
                  {svc.materialsIncluded.map((mat, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2E6B42]" aria-hidden="true" />
                      <span>{mat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="border-t border-[#DFD3BF] pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#5A4B44]">
                Approved Pricing
              </p>
              <p className="mt-1 text-lg font-semibold text-[#701D2D]">
                {svc.priceInr !== null
                  ? `INR ${svc.priceInr.toLocaleString("en-IN")}`
                  : "Confirmed on availability check"}
              </p>
              {svc.pricingNotes ? (
                <p className="mt-1 text-xs text-[#5A4B44]">{svc.pricingNotes}</p>
              ) : null}
            </div>
          </div>
        </div>

        <div id="check-availability" className="lg:col-span-5">
          <div className="lg:sticky lg:top-24">
            <EnquiryForm
              defaultEnquiryType="homam-pooja"
              lockEnquiryType
              prefilledTargetSlug={svc.slug}
              prefilledTargetLabel={svc.title}
              heading="Check Availability"
              subheading={`Request ${svc.title} for your preferred date and location. Arrangements are confirmed only after our team responds.`}
              ctaLabel="Check Availability"
              defaultServiceLocations={svc.availableLocations}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
