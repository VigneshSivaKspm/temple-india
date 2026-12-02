import { useCatalog } from "../context/CatalogContext.tsx";
import { Breadcrumbs } from "../components/Breadcrumbs.tsx";
import { NotFoundPage } from "./NotFoundPage.tsx";

export function LegalPage({ type }: { type: "privacy" | "terms" }) {
  const { catalog } = useCatalog();
  const copy =
    type === "privacy"
      ? catalog.settings.privacyPolicyCopy
      : catalog.settings.termsCopy;

  if (!copy) {
    return <NotFoundPage />;
  }

  const title = type === "privacy" ? "Privacy Policy" : "Terms & Conditions";
  const path = type === "privacy" ? "/privacy-policy" : "/terms";

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: title, path }]} />
      <article className="surface-card rounded-2xl p-6 sm:p-10">
        <h1 className="font-display text-4xl font-bold text-[#241B18]">{title}</h1>
        <div className="mt-6 whitespace-pre-wrap text-sm leading-relaxed text-[#5A4B44]">
          {copy}
        </div>
      </article>
    </div>
  );
}
