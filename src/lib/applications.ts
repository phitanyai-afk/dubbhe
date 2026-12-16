import { cacheLife } from "next/cache";
import { api } from "@/lib/api";
import { getPublishedProducts } from "@/lib/product-lines";
import { getCaseStudyListing } from "@/lib/case-studies";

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
  cta: { label: string; href: string };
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
 * products tagged with the same sector, and the button opens that sector's first case
 * study, or the enquiry form when there is none.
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
  const used = new Set<string>();

  return apps.map((a) => {
    const label = a.sector?.title?.trim() || a.title;
    let id = slugify(label) || `application-${a.id}`;
    if (used.has(id)) id = `${id}-${a.id}`;
    used.add(id);

    const caseStudy = a.sector
      ? caseStudies.find((cs) => cs.category?.toLowerCase() === a.sector!.title.trim().toLowerCase())
      : undefined;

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
      cta: caseStudy
        ? { label: "Read the case study", href: caseStudy.href }
        : { label: "Talk to an expert", href: "/contact" },
    };
  });
}
