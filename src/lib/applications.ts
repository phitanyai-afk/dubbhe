import { cacheLife } from "next/cache";
import { getCaseStudyListing } from "@/lib/case-studies";
import { api } from "@/lib/api";
import { getPublishedProducts } from "@/lib/product-lines";

/** `GET /applications` item (see the API's OpenAPI spec at /docs). */
export type ApiApplication = {
  id: number;
  title: string;
  /** Sanitised HTML. */
  description: string | null;
  image: { url: string; alt: string } | null;
  sector: { id: number; title: string } | null;
};

export type ApplicationItem = {
  /** Anchor for the jump links. */
  id: string;
  label: string;
  title: string;
  html: string;
  image?: { src: string; alt: string };
  /** Published products tagged with the application's sector. */
  systems: { name: string; href: string }[];
  /** "Read the case study", only when the application's sector has published case studies. */
  cta?: { label: string; href: string };
};

async function fetchApplications(): Promise<ApiApplication[]> {
  "use cache";
  cacheLife("minutes");
  // Already in sector order, at most one per sector.
  const { data } = await api<{ data: ApiApplication[] }>("applications");
  return data;
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/**
 * Active applications for the Applications page; [] when none or the API is unreachable.
 * The API has no product or case-study links, so "typical systems" are the published
 * products tagged with the same sector. The button, shown only when case studies are assigned
 * to the application's sector, opens the case-study listing filtered to that sector.
 */
export async function getApplicationItems(): Promise<ApplicationItem[]> {
  let apps: ApiApplication[];
  try {
    apps = await fetchApplications();
  } catch (err) {
    console.error("Failed to load applications", err);
    return [];
  }
  if (!apps.length) return [];

  const [products, { items: caseStudies }] = await Promise.all([getPublishedProducts(), getCaseStudyListing()]);
  // Sectors (lower-cased) that have at least one published case study.
  const sectorsWithStudies = new Set(caseStudies.flatMap((cs) => (cs.category ? [cs.category.trim().toLowerCase()] : [])));
  const used = new Set<string>();

  return apps.map((a) => {
    const label = a.sector?.title?.trim() || a.title;
    let id = slugify(label) || `application-${a.id}`;
    if (used.has(id)) id = `${id}-${a.id}`;
    used.add(id);

    const sectorName = a.sector?.title.trim();

    return {
      id,
      label,
      title: a.title,
      html: a.description?.trim() ?? "",
      image: a.image ? { src: a.image.url, alt: a.image.alt } : undefined,
      systems: a.sector
        ? products
            .filter((p) => p.sectors.some((s) => s.id === a.sector!.id))
            .map((p) => ({ name: p.name, href: `/products/${p.slug}` }))
        : [],
      // The listing selects the matching sector filter (see CaseStudyGrid).
      cta:
        sectorName && sectorsWithStudies.has(sectorName.toLowerCase())
          ? { label: "Read the case study", href: `/case-studies?sector=${encodeURIComponent(sectorName)}` }
          : undefined,
    };
  });
}
