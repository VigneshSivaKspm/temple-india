import { Clock, Globe, Mail, MapPin, Phone } from "lucide-react";
import { useCatalog } from "../context/CatalogContext.tsx";
import { Breadcrumbs } from "../components/Breadcrumbs.tsx";
import { EnquiryForm } from "../components/EnquiryForm.tsx";
import { formatTelHref } from "../components/Layout.tsx";

export function ContactPage() {
  const { catalog } = useCatalog();
  const { settings } = catalog;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ]}
      />

      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A8793C]">
          Direct Assistance
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold text-[#241B18] sm:text-5xl">
          Contact Temple India
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#5A4B44]">
          Reach our pilgrimage coordination desk directly by telephone or share
          your travel, stay, astrology, or Homam enquiry below.
        </p>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        {/* Supplied Contact Details */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="surface-card rounded-2xl p-6 space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#A8793C]">
                Telephone Desk
              </p>
              <a
                href={formatTelHref(settings.primaryPhone)}
                className="mt-2 inline-flex min-h-[44px] items-center gap-2.5 rounded-lg bg-[#701D2D] px-4 py-2.5 text-base font-semibold text-white hover:bg-[#541421]"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>{settings.primaryPhone}</span>
              </a>
              <p className="mt-2 text-xs text-[#5A4B44]">
                Tap-to-call directly from mobile phones for urgent pilgrimages and
                confirmed arrangements.
              </p>
            </div>

            <div className="border-t border-[#EAE0CE] pt-4">
              <div className="flex items-start gap-2.5">
                <Globe className="mt-0.5 h-4 w-4 shrink-0 text-[#A8793C]" aria-hidden="true" />
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-[#5A4B44]">
                    Official Website
                  </h2>
                  <p className="mt-0.5 text-sm font-medium text-[#241B18]">
                    {settings.siteDomain}
                  </p>
                </div>
              </div>
            </div>

            {settings.whatsappEnabled && settings.whatsappNumber ? (
              <div className="border-t border-[#EAE0CE] pt-4">
                <a
                  href={`https://wa.me/${settings.whatsappNumber.replace(/[^\d]/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg border border-[#701D2D] bg-white px-4 py-2 text-sm font-semibold text-[#701D2D]"
                >
                  Message on WhatsApp
                </a>
              </div>
            ) : null}

            {settings.contactEmail ? (
              <div className="border-t border-[#EAE0CE] pt-4 flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#A8793C]" aria-hidden="true" />
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-[#5A4B44]">
                    Email
                  </h2>
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="mt-0.5 block text-sm font-medium text-[#701D2D] hover:underline"
                  >
                    {settings.contactEmail}
                  </a>
                </div>
              </div>
            ) : null}

            {settings.officeAddress ? (
              <div className="border-t border-[#EAE0CE] pt-4 flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#A8793C]" aria-hidden="true" />
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-[#5A4B44]">
                    Office Address
                  </h2>
                  <p className="mt-0.5 text-sm text-[#241B18]">
                    {settings.officeAddress}
                  </p>
                </div>
              </div>
            ) : null}

            {settings.officeHours ? (
              <div className="border-t border-[#EAE0CE] pt-4 flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#A8793C]" aria-hidden="true" />
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-[#5A4B44]">
                    Hours
                  </h2>
                  <p className="mt-0.5 text-sm text-[#241B18]">
                    {settings.officeHours}
                  </p>
                </div>
              </div>
            ) : null}
          </div>

          {settings.mapEmbedUrl ? (
            <div className="surface-card overflow-hidden rounded-2xl p-2">
              <iframe
                src={settings.mapEmbedUrl}
                title="Temple India Office Map"
                loading="lazy"
                className="h-60 w-full rounded-xl border-0"
              />
            </div>
          ) : null}
        </aside>

        <div className="lg:col-span-8">
          <EnquiryForm
            defaultEnquiryType="general"
            heading="Send a Pilgrimage Enquiry"
            subheading="Choose your enquiry category, fill in your preferences, and review your summary before submitting."
            ctaLabel="Review Enquiry"
          />
        </div>
      </div>
    </div>
  );
}
