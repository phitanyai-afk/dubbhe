import type { MetadataRoute } from "next";

const base = process.env.NEXT_SITE_URL ?? "https://www.dubhemerak.com";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${base}/sitemap.xml` };
}
