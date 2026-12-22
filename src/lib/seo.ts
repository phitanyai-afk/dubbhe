import type { Metadata } from "next";

/** The API's resolved `Seo` block (admin overrides, falling back to the content itself). */
export type ApiSeo = {
  title: string;
  description: string | null;
  keywords: string | null;
  /** Absolute URL on the CMS host, not this site; unused (see `seoMetadata`). */
  canonical_url?: string | null;
  robots: string;
  open_graph: {
    type?: string | null;
    title: string;
    description: string | null;
    url?: string | null;
    image: string | null;
    site_name?: string | null;
  };
  twitter?: { card: string | null; title: string; description: string | null; image: string | null } | null;
  sitemap?: { include: boolean; priority: number } | null;
  json_ld: Record<string, unknown> | null;
};

/**
 * Site-wide share image. A page's `openGraph` replaces the root layout's instead of
 * merging with it, so every page that sets one includes this as its last fallback.
 */
export const DEFAULT_SHARE_IMAGE = "/images/hero.webp";

/** Metadata for a page with built-in copy only (no CMS SEO): canonical and Open Graph URL from its route. */
export function staticMetadata(path: string, meta: { title: string; description: string }): Metadata {
  return { ...meta, alternates: { canonical: path }, openGraph: { type: "website", url: path, images: [DEFAULT_SHARE_IMAGE] } };
}

type Fallback = {
  /** This page's route, e.g. "/about-us"; becomes the canonical and Open Graph URL. */
  path?: string;
  /** The content's own title. The API copies it into `seo.title` when no SEO title is set, so a match means "not custom". */
  contentTitle?: string;
  /** Used when there is no custom SEO title; omit to inherit the root layout's title. */
  title?: string;
  description?: string;
  /** Share image when the CMS has none (e.g. a cover or banner). */
  image?: string;
  type?: "website" | "article";
};

/**
 * Next.js metadata from a CMS SEO block, with fallbacks for anything it leaves empty.
 * A custom SEO title is complete, so it replaces the layout's " — Dubhe Merak" suffix.
 * Canonical and Open Graph URLs come from the route (`fallback.path`) on this site's
 * domain (`metadataBase`), not from the CMS: it reports its own host, and its paths can
 * differ from the routes here (e.g. its news page is "/news", the route is "/news-events").
 */
export function seoMetadata(seo: ApiSeo | null | undefined, fallback: Fallback = {}): Metadata {
  const { path } = fallback;
  if (!seo) {
    const { title, description, image, type } = fallback;
    return {
      ...(title && { title }),
      ...(description && { description }),
      ...(path && { alternates: { canonical: path } }),
      openGraph: { type: type ?? "website", url: path, images: [image ?? DEFAULT_SHARE_IMAGE] },
    };
  }

  const custom = !!seo.title && seo.title !== fallback.contentTitle;
  const description = seo.description ?? fallback.description;
  const ogImage = seo.open_graph.image ?? fallback.image ?? DEFAULT_SHARE_IMAGE;
  const ogType =
    seo.open_graph.type === "article" || seo.open_graph.type === "website" ? seo.open_graph.type : (fallback.type ?? "website");
  const twitterImage = seo.twitter?.image ?? ogImage;

  return {
    title: custom ? { absolute: seo.title } : fallback.title,
    description,
    keywords: seo.keywords ?? undefined,
    robots: seo.robots,
    alternates: path ? { canonical: path } : undefined,
    openGraph: {
      type: ogType,
      title: seo.open_graph.title,
      description: seo.open_graph.description ?? description,
      url: path,
      siteName: seo.open_graph.site_name ?? undefined,
      images: [ogImage],
    },
    twitter: seo.twitter
      ? {
          card: seo.twitter.card === "summary" ? "summary" : "summary_large_image",
          title: seo.twitter.title,
          description: seo.twitter.description ?? description,
          images: [twitterImage],
        }
      : undefined,
  };
}
