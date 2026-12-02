import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, Phone, X, ArrowUpRight, ShieldCheck } from "lucide-react";
import { useCatalog } from "../context/CatalogContext.tsx";

const TOP_NAV_ITEMS = [
  { to: "/", label: "Home", end: true },
  { to: "/about", label: "About" },
  { to: "/pilgrimage-tours", label: "Pilgrimage Tours" },
  { to: "/astrologers", label: "Astrologers" },
  { to: "/homam-pooja-services", label: "Homam & Pooja Service" },
  { to: "/best-hotels", label: "Best Hotels" },
  { to: "/contact", label: "Contact" },
];

export function formatTelHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { catalog } = useCatalog();
  const { settings, destinations } = catalog;
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Close mobile menu on route transition
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Escape key & body scroll lock for mobile menu
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileMenuOpen]);

  const featuredDestinations = destinations.filter((d) => d.featuredOnHome).slice(0, 6);

  return (
    <div className="flex min-h-screen flex-col bg-[#FBF7EF] text-[#241B18]">
      {/* Skip to main content link for keyboard users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#701D2D] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      {/* Top utility call strip */}
      <div className="border-b border-[#DFD3BF] bg-[#F3EBDD]/70 text-xs text-[#5A4B44]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-8">
          <p className="font-medium tracking-wide">
            Pilgrimage coordination across India &amp; Nepal · {settings.siteDomain}
          </p>
          <div className="flex items-center gap-4">
            <a
              href={formatTelHref(settings.primaryPhone)}
              className="inline-flex items-center gap-1.5 font-semibold text-[#701D2D] hover:underline underline-offset-4"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{settings.primaryPhone}</span>
            </a>
            {settings.whatsappEnabled && settings.whatsappNumber ? (
              <a
                href={`https://wa.me/${settings.whatsappNumber.replace(/[^\d]/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#241B18] hover:text-[#701D2D]"
              >
                <span>WhatsApp</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
            ) : null}
          </div>
        </div>
      </div>

      {/* Main sticky header */}
      <header className="sticky top-0 z-40 border-b border-[#DFD3BF] bg-[#FBF7EF]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="flex shrink-0 items-center gap-3 rounded-lg py-1 focus-visible:outline-2"
            aria-label={`${settings.siteName} Home`}
          >
            <img
              src={settings.logoImageUrl}
              alt={`${settings.siteName} logo`}
              width={40}
              height={40}
              className="h-10 w-10 object-contain shrink-0"
            />
            <div className="flex flex-col leading-none">
              <span className="font-display text-xl font-bold tracking-tight text-[#241B18] sm:text-2xl">
                {settings.siteName}
              </span>
              <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#A8793C]">
                Sacred Journeys
              </span>
            </div>
          </Link>

          {/* Desktop navigation */}
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-1 lg:flex"
          >
            {TOP_NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? "bg-[#701D2D]/8 text-[#701D2D] font-semibold"
                      : "text-[#241B18] hover:bg-[#F3EBDD] hover:text-[#701D2D]"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive ? (
                      <span
                        className="absolute bottom-0.5 left-3 right-3 h-0.5 rounded-full bg-[#A8793C]"
                        aria-hidden="true"
                      />
                    ) : null}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Desktop header actions */}
          <div className="hidden items-center gap-3 lg:flex">
            <Link
              to="/contact"
              className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[#701D2D] px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#541421]"
            >
              Enquire Now
            </Link>
          </div>

          {/* Mobile controls */}
          <div className="flex items-center gap-2 lg:hidden">
            <a
              href={formatTelHref(settings.primaryPhone)}
              aria-label={`Call Temple India on ${settings.primaryPhone}`}
              className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-lg border border-[#DFD3BF] bg-white text-[#701D2D] transition-colors hover:bg-[#F3EBDD]"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-lg border border-[#DFD3BF] bg-white text-[#241B18] transition-colors hover:bg-[#F3EBDD]"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Accessible mobile menu drawer */}
      {mobileMenuOpen ? (
        <div
          id="mobile-navigation-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          className="fixed inset-0 z-50 flex flex-col bg-[#FBF7EF] lg:hidden"
        >
          <div className="flex items-center justify-between border-b border-[#DFD3BF] px-4 py-3">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2.5"
            >
              <img
                src={settings.logoImageUrl}
                alt={`${settings.siteName} logo`}
                width={36}
                height={36}
                className="h-9 w-9 object-contain"
              />
              <span className="font-display text-xl font-bold text-[#241B18]">
                {settings.siteName}
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#DFD3BF] bg-white text-[#241B18]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <nav
            aria-label="Mobile navigation links"
            className="flex-1 overflow-y-auto px-4 py-5"
          >
            <ul className="space-y-1.5">
              {TOP_NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex min-h-[48px] items-center justify-between rounded-xl px-4 py-3 text-base font-medium transition-colors ${
                        isActive
                          ? "bg-[#701D2D] text-white"
                          : "bg-white border border-[#DFD3BF]/70 text-[#241B18] hover:border-[#A8793C]"
                      }`
                    }
                  >
                    <span>{item.label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>

            <div className="mt-6 rounded-xl border border-[#DFD3BF] bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A8793C]">
                Direct Assistance
              </p>
              <a
                href={formatTelHref(settings.primaryPhone)}
                className="mt-2 flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#701D2D] px-4 py-2.5 text-sm font-medium text-white"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>Call {settings.primaryPhone}</span>
              </a>
              <Link
                to="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-2.5 flex min-h-[46px] items-center justify-center rounded-lg border border-[#701D2D] px-4 py-2.5 text-sm font-medium text-[#701D2D]"
              >
                Send Pilgrimage Enquiry
              </Link>
            </div>
          </nav>
        </div>
      ) : null}

      {/* Main page content */}
      <main id="main-content" className="flex-1">
        {children}
      </main>

      {/* Editorial footer */}
      <footer className="border-t border-[#DFD3BF] bg-[#241B18] text-[#FBF7EF]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            {/* Brand & supplied contact info */}
            <div>
              <Link to="/" className="inline-flex items-center gap-3">
                <img
                  src={settings.logoImageUrl}
                  alt={`${settings.siteName} logo`}
                  width={38}
                  height={38}
                  className="h-10 w-10 rounded-lg bg-[#FBF7EF] p-1 object-contain"
                />
                <div>
                  <span className="block font-display text-2xl font-semibold text-white">
                    {settings.siteName}
                  </span>
                  <span className="block text-[11px] uppercase tracking-[0.18em] text-[#C69C63]">
                    {settings.siteDomain}
                  </span>
                </div>
              </Link>
              <p className="mt-4 text-sm leading-relaxed text-[#E2D6C5]">
                Thoughtful pilgrimage planning, temple-side stays, astrology consultations,
                and Homam &amp; Pooja arrangements designed around families, senior
                travellers, and first-time pilgrims.
              </p>

              <div className="mt-5 space-y-2 text-sm">
                <a
                  href={formatTelHref(settings.primaryPhone)}
                  className="inline-flex items-center gap-2 font-semibold text-[#FBF7EF] hover:text-[#C69C63]"
                >
                  <Phone className="h-4 w-4 text-[#C69C63]" aria-hidden="true" />
                  <span>{settings.primaryPhone}</span>
                </a>
                {settings.contactEmail ? (
                  <p className="text-[#E2D6C5]">
                    <a
                      href={`mailto:${settings.contactEmail}`}
                      className="hover:text-[#C69C63] underline underline-offset-4"
                    >
                      {settings.contactEmail}
                    </a>
                  </p>
                ) : null}
                {settings.officeAddress ? (
                  <p className="text-xs leading-relaxed text-[#CFC0AB]">
                    {settings.officeAddress}
                  </p>
                ) : null}
                {settings.officeHours ? (
                  <p className="text-xs text-[#CFC0AB]">{settings.officeHours}</p>
                ) : null}
                {settings.whatsappEnabled && settings.whatsappNumber ? (
                  <p>
                    <a
                      href={`https://wa.me/${settings.whatsappNumber.replace(/[^\d]/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C69C63] hover:underline"
                    >
                      <span>WhatsApp Support</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </p>
                ) : null}
              </div>
            </div>

            {/* Navigation */}
            <div>
              <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#C69C63]">
                Explore
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {TOP_NAV_ITEMS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="text-[#E2D6C5] transition-colors hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Popular Destinations */}
            <div>
              <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#C69C63]">
                Sacred Destinations
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {featuredDestinations.map((dest) => (
                  <li key={dest.slug}>
                    <Link
                      to={`/best-hotels/${dest.slug}`}
                      className="text-[#E2D6C5] transition-colors hover:text-white"
                    >
                      {dest.name}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    to="/best-hotels"
                    className="font-medium text-[#C69C63] hover:text-white"
                  >
                    View all 27 destinations &rarr;
                  </Link>
                </li>
              </ul>
            </div>

            {/* Regional Circuits & Planning */}
            <div>
              <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#C69C63]">
                Regional Circuits
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link
                    to="/best-hotels/gujarat"
                    className="text-[#E2D6C5] hover:text-white"
                  >
                    Gujarat (Dwarka &amp; Somnath)
                  </Link>
                </li>
                <li>
                  <Link
                    to="/best-hotels/odisha"
                    className="text-[#E2D6C5] hover:text-white"
                  >
                    Odisha (Puri &amp; Bhubaneswar)
                  </Link>
                </li>
                <li>
                  <Link
                    to="/best-hotels/nepal"
                    className="text-[#E2D6C5] hover:text-white"
                  >
                    Nepal (Pashupatinath &amp; Muktinath)
                  </Link>
                </li>
              </ul>

              <div className="mt-6 rounded-xl border border-[#3E302A] bg-[#2E231F] p-4">
                <p className="text-xs font-medium text-[#E2D6C5]">
                  Need family or senior assistance planning your yatra?
                </p>
                <Link
                  to="/contact"
                  className="mt-3 inline-flex min-h-[40px] w-full items-center justify-center rounded-lg bg-[#701D2D] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#8D2A3D]"
                >
                  Request Custom Itinerary
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[#3E302A] pt-6 text-xs text-[#CFC0AB] sm:flex-row sm:items-center">
            <p>
              &copy; {new Date().getFullYear()} {settings.siteName} ({settings.siteDomain}).
              Bookings &amp; ritual dates are confirmed only upon written or phone confirmation from our team.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              {settings.privacyPolicyCopy ? (
                <Link to="/privacy-policy" className="hover:text-white">
                  Privacy Policy
                </Link>
              ) : null}
              {settings.termsCopy ? (
                <Link to="/terms" className="hover:text-white">
                  Terms &amp; Conditions
                </Link>
              ) : null}
              <Link
                to="/admin"
                className="inline-flex items-center gap-1 text-[#A8793C] hover:text-white"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Editorial Studio</span>
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
