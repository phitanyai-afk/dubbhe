import { cacheLife } from "next/cache";
import { api, ApiError, captureRedirect, throwIfRedirect } from "@/lib/api";
import type { YoutubeVideo } from "@/lib/product-detail";
import type { ProductFamilyKey } from "@/lib/product-lines";
import type { CaseStudyCardData } from "@/components/ui/CaseStudyCard";
import type { ListedCaseStudy } from "@/components/inner/CaseStudyGrid";
import type { ApiSeo } from "@/lib/seo";

/**
 * `GET /case-studies` item (see the API's OpenAPI spec at /docs). The live API
 * also returns `location`, `stat` and `sector`, which the spec does not list yet.
 */
export type ApiCaseStudy = {
  id: number;
  slug: string;
  title: string;
  excerpt: string | null;
  /** Cover; used wherever the dedicated images below are missing. */
  image: { url: string; alt: string } | null;
  /**
   * Card image for listings, and wide banner for the detail page's hero. Not live in the
   * API yet: the names are assumed, and a plain URL string is accepted as well as an image.
   */
  listing_image?: ApiImageField;
  banner_image?: ApiImageField;
  location?: string | null;
  stat?: { icon_url: string | null; count: string | null; description: string | null } | null;
  /** Unset on every published entry so far; accept either a title or a sector object. */
  sector?: string | { title?: string | null; name?: string | null } | null;
  sort_order: number;
};

type Img = { url: string; alt: string };

type ApiImageField = Img | string | null | undefined;

/** First usable image among the candidates, as `{ src, alt }`; `alt` falls back to the cover's. */
export function pickImage(cs: ApiCaseStudy, ...fields: ApiImageField[]): { src: string; alt: string } | undefined {
  for (const f of fields) {
    const url = typeof f === "string" ? f : f?.url;
    if (url?.trim()) return { src: url, alt: (typeof f === "object" && f?.alt) || cs.image?.alt || cs.title };
  }
  return undefined;
}

/** One of the problem / solution / installation steps. Text fields are plain text. */
export type ApiCaseStudyStep = {
  title: string | null;
  description: string | null;
  /** One-line takeaway shown in a callout. */
  note: string | null;
  image: Img | null;
  video?: YoutubeVideo | null;
} | null;

/**
 * `GET /case-studies/{slug}`. The live API returns these structured fields rather than
 * the `content` HTML the OpenAPI spec describes, so every field is treated as optional.
 */
export type ApiCaseStudyDetail = ApiCaseStudy & {
  install_time?: string | null;
  disruption?: string | null;
  systems_installed?: { id: number; slug: string; name: string; family: { key: ProductFamilyKey; label: string } }[];
  problem?: ApiCaseStudyStep;
  solution?: ApiCaseStudyStep;
  installation?: ApiCaseStudyStep;
  outcome?: { description: string | null; results: { title: string; description: string | null }[] } | null;
  videos?: (YoutubeVideo & { title: string | null; description: string | null })[];
  gallery?: { url: string; title: string | null; alt: string }[];
  seo?: ApiSeo | null;
  updated_at?: string | null;
};

type Page = { data: ApiCaseStudy[]; meta?: { last_page?: number } };

/** Hard stop so a misbehaving `last_page` can't fan out into hundreds of requests. */
const MAX_PAGES = 10;

async function fetchCaseStudies(): Promise<ApiCaseStudy[]> {
  "use cache";
  cacheLife("minutes");
  // Paginated (12 per page): fetch the first page, then the rest in parallel.
  const first = await api<Page>("case-studies?page=1");
  const lastPage = Math.min(first.meta?.last_page ?? 1, MAX_PAGES);
  const rest = await Promise.all(
    Array.from({ length: lastPage - 1 }, (_, i) => api<Page>(`case-studies?page=${i + 2}`)),
  );
  return [first, ...rest].flatMap((p) => p.data).sort((a, b) => a.sort_order - b.sort_order);
}

/**
 * One published case study, or null when the API doesn't know the slug. Other failures
 * throw, so a revalidation during an API outage keeps the last good page instead of a 404.
 */
export async function getCaseStudyDetail(slug: string): Promise<ApiCaseStudyDetail | null> {
  return throwIfRedirect(await fetchCaseStudyDetail(slug));
}

async function fetchCaseStudyDetail(slug: string) {
  "use cache";
  cacheLife("minutes");
  return captureRedirect(async () => {
    try {
      const { data } = await api<{ data: ApiCaseStudyDetail }>(`case-studies/${encodeURIComponent(slug)}`);
      return data;
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return null;
      throw err;
    }
  });
}

/** Slugs of every published case study; [] when none or the API is unreachable. */
export async function getCaseStudySlugs(): Promise<string[]> {
  try {
    return (await fetchCaseStudies()).map((cs) => cs.slug);
  } catch (err) {
    console.error("Failed to load case studies", err);
    return [];
  }
}

export const sectorTitle = (s: ApiCaseStudy["sector"]): string | undefined =>
  (typeof s === "string" ? s : (s?.title ?? s?.name))?.trim() || undefined;

/** The card prints the stat label over two lines; break it near the middle at a space. */
function splitLabel(text: string): readonly [string, string] {
  const words = text.trim().split(/\s+/);
  if (words.length < 2) return [text.trim(), ""];
  let best = 1;
  for (let i = 1; i < words.length; i++) {
    const diff = (n: number) => Math.abs(words.slice(0, n).join(" ").length - words.slice(n).join(" ").length);
    if (diff(i) < diff(best)) best = i;
  }
  return [words.slice(0, best).join(" "), words.slice(best).join(" ")];
}

const toCard = (cs: ApiCaseStudy): CaseStudyCardData => {
  const sector = sectorTitle(cs.sector);
  const kicker = [sector, cs.location?.trim()].filter(Boolean).join(" · ");
  const { stat } = cs;
  return {
    kicker: kicker || undefined,
    title: cs.title,
    excerpt: cs.excerpt ?? undefined,
    href: `/case-studies/${cs.slug}`,
    image: pickImage(cs, cs.listing_image, cs.image),
    metric:
      stat?.icon_url && stat.count
        ? { icon: stat.icon_url, value: stat.count, label: splitLabel(stat.description ?? "") }
        : undefined,
  };
};

/** First `limit` published case studies as cards; [] when none or the API is unreachable. */
export async function getCaseStudyCards(limit: number): Promise<CaseStudyCardData[]> {
  try {
    return (await fetchCaseStudies()).slice(0, limit).map(toCard);
  } catch (err) {
    console.error("Failed to load case studies", err);
    return [];
  }
}

/** Details of each case study (cached), null where one fails to load. */
function getDetails(all: ApiCaseStudy[]): Promise<(ApiCaseStudyDetail | null)[]> {
  return Promise.all(
    all.map((cs) =>
      getCaseStudyDetail(cs.slug).catch((err) => {
        console.error(`Failed to load case study "${cs.slug}"`, err);
        return null;
      }),
    ),
  );
}

/**
 * Case studies whose installed systems include the product (first `limit`, in display order).
 * The listing doesn't say which products were installed, so each study's details are read
 * (cached); one that fails to load is skipped. [] when none or the API is unreachable.
 */
export async function getCaseStudyCardsForProduct(productSlug: string, limit: number): Promise<CaseStudyCardData[]> {
  try {
    const all = await fetchCaseStudies();
    const details = await getDetails(all);
    return all
      .filter((_, i) => details[i]?.systems_installed?.some((s) => s.slug === productSlug))
      .slice(0, limit)
      .map(toCard);
  } catch (err) {
    console.error("Failed to load case studies", err);
    return [];
  }
}

/**
 * Every published case study for the listing page, with its installed products (names, from
 * its details' `systems_installed`; none when that fails to load), plus the sectors to filter
 * by (in order of first appearance). Empty when none or the API is unreachable.
 */
export async function getCaseStudyListing(): Promise<{ items: ListedCaseStudy[]; filters: string[] }> {
  try {
    const all = await fetchCaseStudies();
    const details = await getDetails(all);
    const items = all.map((cs, i) => ({
      ...toCard(cs),
      category: sectorTitle(cs.sector),
      products: (details[i]?.systems_installed ?? []).map((s) => s.name?.trim()).filter((n): n is string => !!n),
    }));
    const filters = [...new Set(items.flatMap((i) => (i.category ? [i.category] : [])))];
    return { items, filters };
  } catch (err) {
    console.error("Failed to load case studies", err);
    return { items: [], filters: [] };
  }
}
