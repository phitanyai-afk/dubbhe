import { cacheLife } from "next/cache";
import { api, ApiError, captureRedirect, throwIfRedirect } from "@/lib/api";
import type { ApiSeo } from "@/lib/seo";
import type { YoutubeVideo } from "@/lib/product-detail";
import type { ProductFamilyKey } from "@/lib/product-lines";

/** `GET /technologies` item (not in the API's OpenAPI spec yet; shape taken from the live API). */
export type ApiTechnology = {
  id: number;
  slug: string;
  /** Product family the technology belongs to; null until chosen in the admin. */
  family?: { key: ProductFamilyKey; label: string } | null;
  title: string;
  tagline: string | null;
  short_description: string | null;
  /** Card image for the overview page. */
  image: Img | null;
  sort_order: number;
};

type Img = { url: string; alt: string };

/** Image field as `{ src, alt }`; also accepts a bare URL string. */
export function toImage(f: Img | string | null | undefined, alt: string): { src: string; alt: string } | undefined {
  const url = typeof f === "string" ? f : f?.url;
  if (!url?.trim()) return undefined;
  return { src: url, alt: (typeof f === "object" && f?.alt) || alt };
}

/** `GET /technologies/{slug}`. `section_one.description` is sanitised HTML; the rest is plain text. */
export type ApiTechnologyDetail = ApiTechnology & {
  /** Wide hero image for the detail page. */
  banner?: Img | string | null;
  section_one?: {
    tagline: string | null;
    title_part_one: string | null;
    title_part_two: string | null;
    description: string | null;
    /** YouTube video beside the intro. `title`: the admin's video title (not sent by the API yet). */
    video?: (YoutubeVideo & { title?: string | null }) | null;
    text_boxes: string[] | null;
  } | null;
  section_two?: {
    title_tag: string | null;
    title_part_one: string | null;
    title_part_two: string | null;
    short_description: string | null;
    stats: { title: string | null; stats: string | null; sub_title: string | null; sub_description: string | null }[] | null;
  } | null;
  section_three?: {
    tagline: string | null;
    title_part_one: string | null;
    title_part_two: string | null;
    short_description: string | null;
  } | null;
  seo?: ApiSeo | null;
  updated_at?: string | null;
};

export type TechnologyCard = {
  slug: string;
  eyebrow?: string;
  title: string;
  body: string;
  href: string;
  cta: string;
  image?: { src: string; alt: string };
};

/** Overview-card art direction the API has no fields for (family, image: until the CMS has one), by slug. */
const local: Record<string, Pick<TechnologyCard, "cta" | "image" | "body"> & { family: string; topic: string }> = {
  "wastewater-treatment": {
    family: "Dubhe Merak",
    topic: "Wastewater",
    cta: "Explore wastewater treatment",
    body: "Aerobic, anaerobic and physical treatment — automated. MBBR, MBR, FBBR and CPR plants, customised to each site's effluent.",
    image: { src: "/images/products/tusker-gold-elephant.webp", alt: "Tusker Gold unit beside an elephant on a misty lake" },
  },
  "domestic-water-treatment": {
    family: "Dubhe Richus",
    topic: "Domestic water",
    cta: "Explore domestic water treatment",
    body: "Gravity-powered filtration through natural stone media. No electricity, no added chemicals, and a manual backwash every 5–7 days.",
    image: { src: "/images/pages/technology-banner.webp", alt: "Clear water splashing" },
  },
};

async function fetchTechnologies(): Promise<ApiTechnology[]> {
  "use cache";
  cacheLife("minutes");
  const { data } = await api<{ data: ApiTechnology[] }>("technologies");
  return [...data].sort((a, b) => a.sort_order - b.sort_order);
}

/**
 * One published technology, or null when the API doesn't know the slug. Other failures
 * throw, so a revalidation during an API outage keeps the last good page instead of a 404.
 */
export async function getTechnologyDetail(slug: string): Promise<ApiTechnologyDetail | null> {
  return throwIfRedirect(await fetchTechnologyDetail(slug));
}

async function fetchTechnologyDetail(slug: string) {
  "use cache";
  cacheLife("minutes");
  return captureRedirect(async () => {
    try {
      const { data } = await api<{ data: ApiTechnologyDetail }>(`technologies/${encodeURIComponent(slug)}`);
      return data;
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return null;
      throw err;
    }
  });
}

/** Slugs of every published technology; [] when none or the API is unreachable. */
export async function getTechnologySlugs(): Promise<string[]> {
  try {
    return (await fetchTechnologies()).map((t) => t.slug);
  } catch (err) {
    console.error("Failed to load technologies", err);
    return [];
  }
}

/** Published technologies in display order; [] when none or the API is unreachable. */
export async function getPublishedTechnologies(): Promise<ApiTechnology[]> {
  try {
    return await fetchTechnologies();
  } catch (err) {
    console.error("Failed to load technologies", err);
    return [];
  }
}

/**
 * Published technologies as overview cards: the API decides which show, their order,
 * title and summary. [] when none or the API is unreachable.
 */
export async function getTechnologyCards(): Promise<TechnologyCard[]> {
  let techs: ApiTechnology[];
  try {
    techs = await fetchTechnologies();
  } catch (err) {
    console.error("Failed to load technologies", err);
    return [];
  }

  return techs.map((t) => {
    const art = local[t.slug];
    return {
      slug: t.slug,
      eyebrow: [t.family?.label?.trim() || art?.family, art?.topic].filter(Boolean).join(" · ") || undefined,
      title: t.title,
      body: t.short_description?.trim() || art?.body || "",
      href: `/technology/${t.slug}`,
      cta: art?.cta ?? `Explore ${t.title.toLowerCase()}`,
      image: toImage(t.image, t.title) ?? art?.image,
    };
  });
}
