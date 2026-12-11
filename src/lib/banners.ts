import { cacheLife } from "next/cache";
import { api } from "@/lib/api";

export type BannerPageKey =
  | "home"
  | "waste_water_treatment"
  | "water_treatment"
  | "products"
  | "applications"
  | "case_studies"
  | "contact";

export type PageBanner = {
  id: number;
  page: { key: BannerPageKey; label: string };
  heading: string;
  subheading: string | null;
  image: { url: string; alt: string };
  sort_order: number;
};

async function fetchPageBanners(page: BannerPageKey): Promise<PageBanner[]> {
  "use cache";
  cacheLife("minutes");
  const { data } = await api<{ data: PageBanner[] }>(`banners/${page}`);
  return [...data].sort((a, b) => a.sort_order - b.sort_order);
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
