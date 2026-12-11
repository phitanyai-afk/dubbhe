import type { MetadataRoute } from "next";
import { getProductSlugs } from "@/lib/product-lines";
import { blog, news } from "@/lib/media";

const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.dubhemerak.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const productSlugs = await getProductSlugs();
  const pages = [
    "",
    "/about",
    "/technology",
    "/technology/wastewater-treatment",
    "/technology/domestic-water-treatment",
    "/products",
    "/applications",
    "/case-studies",
    "/case-studies/hotel-kochi",
    "/news-events",
    "/blog",
    "/testimonials",
    "/faq",
    "/contact",
    "/privacy",
    "/terms",
    "/cookie-policy",
  ];
  return [
    ...pages.map((path) => ({ url: `${base}${path}`, changeFrequency: "monthly" as const, priority: path === "" ? 1 : 0.7 })),
    ...productSlugs.map((slug) => ({ url: `${base}/products/${slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...news.map((p) => ({ url: `${base}/news-events/${p.slug}`, lastModified: p.date, changeFrequency: "yearly" as const, priority: 0.5 })),
    ...blog.map((p) => ({ url: `${base}/blog/${p.slug}`, lastModified: p.date, changeFrequency: "yearly" as const, priority: 0.5 })),
  ];
}
