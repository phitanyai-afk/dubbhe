import { cacheLife } from "next/cache";
import { api, ApiError } from "@/lib/api";

/** A page's slug in the CMS Pages module (`/pages`), e.g. "home", "about-us", "privacy-policy". */
export type BannerPageKey = string;

export type PageBanner = {
  id: number;
  page: { key: BannerPageKey; label: string; path?: string };
  heading: string;
  subheading: string | null;
  image: { url: string; alt: string };
  sort_order: number;
};

async function fetchPageBanners(page: BannerPageKey): Promise<PageBanner[]> {
  "use cache";
  cacheLife("minutes");
  // A page the CMS doesn't know has no banners. Caught here because an error thrown inside
  // the cache fails the build even when the caller catches it.
  try {
    const { data } = await api<{ data: PageBanner[] }>(`banners/${page}`);
    return [...data].sort((a, b) => a.sort_order - b.sort_order);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return [];
    throw err;
  }
}

/**
 * Published banners of one page, in display order. Returns [] if the API is
 * unreachable so pages fall back to their built-in content instead of failing.
 */
export async function getPageBanners(page: BannerPageKey): Promise<PageBanner[]> {
  try {
    return await fetchPageBanners(page);
  } catch (err) {
    console.error(`Failed to load "${page}" banners`, err);
    return [];
  }
}

export type BannerHero = {
  /** Banner photo (decorative: it sits behind the page title, so empty alt). */
  image?: { src: string; alt: string };
  heading?: string;
  subheading?: string;
};

/**
 * A CMS page's hero from the Page Banners module (keyed by the page's CMS slug): image,
 * heading and subheading, each undefined when not set, so pages fall back to their
 * built-in hero field by field. All undefined when the page has no banner.
 */
export async function getBannerHero(slug: BannerPageKey): Promise<BannerHero> {
  const [banner] = await getPageBanners(slug);
  if (!banner) return {};
  const url = banner.image?.url?.trim();
  return {
    image: url ? { src: url, alt: "" } : undefined,
    heading: banner.heading?.trim() || undefined,
    subheading: banner.subheading?.trim() || undefined,
  };
}
