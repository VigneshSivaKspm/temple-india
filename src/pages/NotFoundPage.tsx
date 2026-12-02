import { Link } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:px-8">
      <div className="surface-card mx-auto rounded-3xl p-8 sm:p-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#A8793C]/50 bg-[#FBF7EF] text-[#701D2D]">
          <Compass className="h-7 w-7" aria-hidden="true" />
        </div>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#A8793C]">
          404 · Route Unavailable
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold text-[#241B18] sm:text-5xl">
          This Sacred Path Could Not Be Found
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#5A4B44]">
          The page or listing you opened may still be in draft preparation, or
          the web address may have a typo. Explore all 27 published temple
          destinations or return home below.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#701D2D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#541421]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Return Home</span>
          </Link>
          <Link
            to="/best-hotels"
            className="inline-flex min-h-[44px] items-center rounded-lg border border-[#DFD3BF] bg-white px-5 py-2.5 text-sm font-semibold text-[#701D2D] hover:border-[#A8793C]"
          >
            Browse All 27 Destinations
          </Link>
          <Link
            to="/contact"
            className="inline-flex min-h-[44px] items-center rounded-lg border border-[#DFD3BF] bg-white px-5 py-2.5 text-sm font-medium text-[#241B18]"
          >
            Contact Team
          </Link>
        </div>
      </div>
    </div>
  );
}
