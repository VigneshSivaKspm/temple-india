import { useParams } from "react-router-dom";
import { Award, Clock, Globe, Languages, ShieldCheck } from "lucide-react";
import { useCatalog } from "../context/CatalogContext.tsx";
import { Breadcrumbs } from "../components/Breadcrumbs.tsx";
import { ArchitecturalPlate } from "../components/ArchitecturalPlate.tsx";
import { EnquiryForm } from "../components/EnquiryForm.tsx";
import { NotFoundPage } from "./NotFoundPage.tsx";
import { resolveRouteSeo } from "../lib/seo.ts";

export function AstrologerDetailPage() {
  const { astrologerSlug } = useParams<{ astrologerSlug: string }>();
  const { catalog } = useCatalog();
  const astro = catalog.astrologers.find((a) => a.slug === astrologerSlug);

  if (!astro) {
    return <NotFoundPage />;
  }

  const seo = resolveRouteSeo(
    `/astrologers/${astro.slug}`,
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
              imageUrl={astro.approvedImageUrl}
              alt={astro.imageAlt}
              title={astro.displayName}
              subtitle={astro.specialisations.join(" · ")}
              motif="mandapam"
              aspectClass="aspect-[16/9]"
              priority
            />
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A8793C]">
              Astrology Consultation
            </p>
            <h1 className="mt-2 font-display text-4xl font-semibold text-[#241B18] sm:text-5xl">
              {astro.displayName}
            </h1>
            {astro.tamilName ? (
              <p className="font-tamil mt-1 text-base text-[#5A4B44]">
                {astro.tamilName}
              </p>
            ) : null}
            <p className="mt-4 text-base leading-relaxed text-[#5A4B44]">
              {astro.biography}
            </p>
          </div>

          <div className="surface-card grid gap-4 rounded-2xl p-6 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#5A4B44]">
                Specialisations
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {astro.specialisations.map((sp) => (
                  <span
                    key={sp}
                    className="rounded-full border border-[#DFD3BF] bg-[#FBF7EF] px-3 py-1 text-xs font-medium text-[#701D2D]"
                  >
                    {sp}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-3 text-sm text-[#241B18]">
              <div className="flex items-start gap-2.5">
                <Languages className="mt-0.5 h-4 w-4 text-[#A8793C]" aria-hidden="true" />
                <div>
                  <span className="font-medium">Languages: </span>
                  {astro.languages.join(", ")}
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Globe className="mt-0.5 h-4 w-4 text-[#A8793C]" aria-hidden="true" />
                <div>
                  <span className="font-medium">Modes: </span>
                  {astro.consultationModes.join(", ")}
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 text-[#A8793C]" aria-hidden="true" />
                <div>
                  <span className="font-medium">Duration: </span>
                  {astro.durationLabel}
                </div>
              </div>
            </div>
          </div>

          {/* Credentials & Experience ONLY shown when approved */}
          {(astro.approvedCredentials || astro.approvedExperience) && (
            <div className="surface-card space-y-3 rounded-2xl p-6">
              <div className="flex items-center gap-2 font-display text-2xl font-semibold text-[#241B18]">
                <Award className="h-5 w-5 text-[#A8793C]" aria-hidden="true" />
                <span>Approved Background</span>
              </div>
              {astro.approvedCredentials ? (
                <p className="text-sm text-[#5A4B44]">
                  <strong>Credentials:</strong> {astro.approvedCredentials}
                </p>
              ) : null}
              {astro.approvedExperience ? (
                <p className="text-sm text-[#5A4B44]">
                  <strong>Experience:</strong> {astro.approvedExperience}
                </p>
              ) : null}
            </div>
          )}

          <div className="rounded-2xl border border-[#DFD3BF] bg-white p-5">
            <div className="flex items-start gap-3 text-xs leading-relaxed text-[#5A4B44]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#A8793C]" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[#241B18]">
                  Fee &amp; Ethical Consultation Note
                </p>
                <p className="mt-1">
                  {astro.feeInr !== null
                    ? `Consultation fee: INR ${astro.feeInr.toLocaleString("en-IN")}. `
                    : "Consultation fee confirmed upon appointment scheduling. "}
                  {astro.feeNotes || ""} Consultations provide traditional Vedic
                  interpretation for personal guidance and make no guarantee of
                  specific outcomes.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div id="request" className="lg:col-span-5">
          <div className="lg:sticky lg:top-24">
            <EnquiryForm
              defaultEnquiryType="astrology"
              lockEnquiryType
              prefilledTargetSlug={astro.slug}
              prefilledTargetLabel={astro.displayName}
              heading={`Request Consultation`}
              subheading={`Submit a consultation request for ${astro.displayName}. You can review all fields before sending.`}
              ctaLabel="Review Consultation Request"
              birthDetailsRequired={astro.requiresBirthDetails}
              birthDetailsPurpose={astro.birthDetailsPurpose}
              defaultConsultationModes={astro.consultationModes}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
