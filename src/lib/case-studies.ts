import { cacheLife } from "next/cache";
import { api } from "@/lib/api";
import type { CaseStudyCardData } from "@/components/ui/CaseStudyCard";

/** `GET /case-studies` item (see the API's OpenAPI spec at /docs). */
export type ApiCaseStudy = {
  id: number;
  slug: string;
  title: string;
  excerpt: string | null;
  image: { url: string; alt: string } | null;
  sort_order: number;
};

async function fetchCaseStudies(): Promise<ApiCaseStudy[]> {
  "use cache";
  cacheLife("minutes");
  // Paginated (12 per page); the first page is plenty for the homepage.
  const { data } = await api<{ data: ApiCaseStudy[] }>("case-studies");
  return [...data].sort((a, b) => a.sort_order - b.sort_order);
}

const toCard = (cs: ApiCaseStudy): CaseStudyCardData => ({
  title: cs.title,
  excerpt: cs.excerpt ?? undefined,
  href: `/case-studies/${cs.slug}`,
  image: cs.image ? { src: cs.image.url, alt: cs.image.alt } : undefined,
});

/** First `limit` published case studies as cards; [] when none or the API is unreachable. */
export async function getCaseStudyCards(limit: number): Promise<CaseStudyCardData[]> {
  try {
    return (await fetchCaseStudies()).slice(0, limit).map(toCard);
  } catch (err) {
    console.error("Failed to load case studies", err);
    return [];
  }
}
