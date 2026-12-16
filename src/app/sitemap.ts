import type { MetadataRoute } from "next";
import { getProductSlugs } from "@/lib/product-lines";
import { getCaseStudySlugs } from "@/lib/case-studies";
import { getTechnologySlugs } from "@/lib/technologies";
import { getPosts } from "@/lib/posts";

const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.dubhemerak.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [productSlugs, caseStudySlugs, technologySlugs, news, blog] = await Promise.all([
    getProductSlugs(),
    getCaseStudySlugs(),
    getTechnologySlugs(),
    getPosts("news"),
    getPosts("blog"),
  ]);
  const pages = [
    "",
    "/about",
    "/technology",
    // Hand-built until the CMS publishes it; dropped below if it is also an API slug.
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
    ...technologySlugs.map((slug) => `/technology/${slug}`),
  ];
  return [
    // A static path can also come from the API; list each URL once.
    ...[...new Set(pages)].map((path) => ({ url: `${base}${path}`, changeFrequency: "monthly" as const, priority: path === "" ? 1 : 0.7 })),
    ...productSlugs.map((slug) => ({ url: `${base}/products/${slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...caseStudySlugs.map((slug) => ({ url: `${base}/case-studies/${slug}`, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...news.map((p) => ({ url: `${base}/news-events/${p.slug}`, lastModified: p.date, changeFrequency: "yearly" as const, priority: 0.5 })),
    ...blog.map((p) => ({ url: `${base}/blog/${p.slug}`, lastModified: p.date, changeFrequency: "yearly" as const, priority: 0.5 })),
  ];
}
