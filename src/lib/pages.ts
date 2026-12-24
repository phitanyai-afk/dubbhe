import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { api, ApiError, captureRedirect, throwIfRedirect } from "@/lib/api";
import { seoMetadata, type ApiSeo } from "@/lib/seo";

type Img = { url: string; alt: string };

/** `about` block of `GET /pages/about-us`. Text fields are plain text with line breaks kept. */
export type ApiAbout = {
  intro: { title: string | null; description: string | null; image: Img | null } | null;
  counters: { id: number; icon_url: string; prefix: string | null; count: string; title: string }[] | null;
  families: { dubhe_richus: string | null; dubhe_merak: string | null } | null;
  leaders: { id: number; name: string; designation: string; description: string | null; image: Img | null }[] | null;
  team_image: Img | null;
};

/** `GET /pages/{slug}` (the API's `PageDetail` schema). */
export type ApiPageDetail = {
  id: number;
  slug: string;
  /** Frontend route, e.g. "/about-us"; custom pages live at "/{slug}". */
  path?: string;
  /** True for the fixed navigation pages; false for custom pages added in the admin. */
  is_system?: boolean;
  title: string;
  excerpt: string | null;
  /** Sanitised HTML. */
  content: string | null;
  /** ISO 8601. */
  updated_at?: string | null;
  seo?: ApiSeo | null;
  /** Only on `about-us`; null until saved in the admin. */
  about?: ApiAbout | null;
};

/** null when the API doesn't know the slug. */
async function fetchPage(slug: string): Promise<ApiPageDetail | null> {
  return throwIfRedirect(await fetchPageCached(slug));
}

async function fetchPageCached(slug: string) {
  "use cache";
  cacheLife("minutes");
  return captureRedirect(async () => {
    // Caught here because the error's type and status don't survive the cache boundary.
    try {
      const { data } = await api<{ data: ApiPageDetail }>(`pages/${encodeURIComponent(slug)}`);
      return data;
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return null;
      throw err;
    }
  });
}

/**
 * A CMS page (`about-us`, `contact`, …), or null when the API is unreachable or doesn't
 * know the slug; pages then fall back to their built-in copy.
 */
export async function getPage(slug: string): Promise<ApiPageDetail | null> {
  try {
    return await fetchPage(slug);
  } catch (err) {
    console.error(`Failed to load the "${slug}" page`, err);
    return null;
  }
}

/**
 * Metadata for a system page from its CMS SEO block, with built-in fallbacks (omit them
 * to inherit the root layout's defaults).
 */
export function pageMetadata(
  page: ApiPageDetail | null,
  fallback: { path: string; title?: string; description?: string },
): Metadata {
  return seoMetadata(page?.seo, { ...fallback, contentTitle: page?.title, type: "website" });
}

/** `GET /pages` item. */
type ApiPageSummary = Pick<ApiPageDetail, "id" | "slug" | "path" | "is_system" | "title" | "excerpt">;

async function fetchPages(): Promise<ApiPageSummary[]> {
  "use cache";
  cacheLife("minutes");
  const { data } = await api<{ data: ApiPageSummary[] }>("pages");
  return data;
}

/** Slugs of the published custom pages (added in the admin); [] when none or the API is unreachable. */
export async function getCustomPageSlugs(): Promise<string[]> {
  try {
    return (await fetchPages()).filter((p) => p.is_system === false).map((p) => p.slug);
  } catch (err) {
    console.error("Failed to load pages", err);
    return [];
  }
}

/**
 * A published custom page, or null when the API doesn't know the slug or it is a system page
 * (those have their own routes). Other failures throw, so a revalidation during an API outage
 * keeps the last good page instead of caching a 404.
 */
export async function getCustomPage(slug: string): Promise<ApiPageDetail | null> {
  const page = await fetchPage(slug);
  return page?.is_system === false ? page : null;
}

/** Plain-text CMS field → paragraphs. */
export const paragraphs = (text: string | null | undefined) =>
  (text ?? "")
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
