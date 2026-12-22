import { cacheLife } from "next/cache";
import { api, ApiError, captureRedirect, throwIfRedirect } from "@/lib/api";
import type { ApiProduct } from "@/lib/product-lines";
import type { ApiSeo } from "@/lib/seo";

type Img = { url: string; alt: string };

/** `{ youtube_id, url, embed_url, thumbnail_url }` as the API sends videos. */
export type YoutubeVideo = { youtube_id: string; url: string; embed_url: string; thumbnail_url: string };

/** `GET /products/{slug}` (see the API's OpenAPI spec at /docs). HTML fields are sanitised by the API. */
export type ApiProductDetail = ApiProduct & {
  /** HTML. */
  description: string | null;
  /** Heading shown just above the full description. */
  content_title: string | null;
  counters: { count: string; title: string }[];
  gallery: { url: string; title: string | null; alt: string }[];
  videos: (YoutubeVideo & { title: string | null; description: string | null })[];
  specifications: { label: string; value: string }[];
  features: { title: string; subtitle: string | null }[];
  overview: {
    short_title: string | null;
    title: { part_one: string; part_two: string | null };
    /** HTML. */
    description: string | null;
    helps_reduce: string[];
    features: string[];
    video: (YoutubeVideo & { title: string | null }) | null;
  } | null;
  support: {
    title: string;
    /** HTML. */
    description: string | null;
    items: { title: string; description: string | null }[];
  } | null;
  working_advantages: { title: string; count: number; unit: string | null; text: string | null; description: string | null }[];
  why_choose: string[];
  related_features: string[];
  technical_diagram: Img | null;
  brochure: { url: string; filename: string | null } | null;
  seo: ApiSeo | null;
  updated_at: string | null;
};

/**
 * One published product, or null when the API doesn't know the slug (or it isn't
 * published). Other failures throw, so a revalidation during an API outage keeps
 * serving the last good page instead of caching a 404.
 */
export async function getProductDetail(slug: string): Promise<ApiProductDetail | null> {
  return throwIfRedirect(await fetchProductDetail(slug));
}

async function fetchProductDetail(slug: string) {
  "use cache";
  cacheLife("minutes");
  return captureRedirect(async () => {
    try {
      const { data } = await api<{ data: ApiProductDetail }>(`products/${encodeURIComponent(slug)}`);
      return data;
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return null;
      throw err;
    }
  });
}
