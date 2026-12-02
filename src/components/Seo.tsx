import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useCatalog } from "../context/CatalogContext.tsx";
import { resolveRouteSeo } from "../lib/seo.ts";
import { SITE_URL } from "../lib/site.ts";

function setMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

/** Keeps <title>, meta tags, canonical link and JSON-LD in sync with the route. */
export function Seo() {
  const { pathname } = useLocation();
  const { catalog } = useCatalog();

  useEffect(() => {
    const meta = resolveRouteSeo(pathname, catalog, SITE_URL);
    const canonicalUrl = `${SITE_URL}${meta.canonicalPath === "/" ? "" : meta.canonicalPath}`;

    document.title = meta.title;
    setMeta("name", "description", meta.description);
    setMeta("name", "robots", meta.noindex ? "noindex, nofollow" : "index, follow");
    setMeta("property", "og:site_name", "Temple India");
    setMeta("property", "og:type", "website");
    setMeta("property", "og:title", meta.title);
    setMeta("property", "og:description", meta.description);
    setMeta("property", "og:url", canonicalUrl);
    setMeta("property", "og:image", meta.ogImage);
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", meta.title);
    setMeta("name", "twitter:description", meta.description);
    setMeta("name", "twitter:image", meta.ogImage);

    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "canonical";
      document.head.appendChild(link);
    }
    link.href = canonicalUrl;

    document.head
      .querySelectorAll('script[data-route-jsonld="1"]')
      .forEach((n) => n.remove());
    for (const schema of meta.jsonLd) {
      const s = document.createElement("script");
      s.type = "application/ld+json";
      s.dataset.routeJsonld = "1";
      s.text = JSON.stringify(schema);
      document.head.appendChild(s);
    }
  }, [pathname, catalog]);

  return null;
}
