import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { api } from "@/lib/api";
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
  title: string;
  excerpt: string | null;
  /** Sanitised HTML. */
  content: string | null;
  seo?: ApiSeo | null;
  /** Only on `about-us`; null until saved in the admin. */
  about?: ApiAbout | null;
};

async function fetchPage(slug: string): Promise<ApiPageDetail> {
  "use cache";
  cacheLife("minutes");
  const { data } = await api<{ data: ApiPageDetail }>(`pages/${encodeURIComponent(slug)}`);
  return data;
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

/** Plain-text CMS field → paragraphs. */
export const paragraphs = (text: string | null | undefined) =>
  (text ?? "")
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
