import type { NextConfig } from "next";

// CMS images (banners, products, ...) are served from the API host's /storage folder.
const apiHost = new URL(
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://dubhemerak.phitanydev.in/api/v1/",
).hostname;

const nextConfig: NextConfig = {
  // The browser needs the (public) reCAPTCHA site key, but Next.js only exposes NEXT_PUBLIC_
  // variables by itself. Listing it here inlines it at build time; without this, forms send no token.
  env: {
    NEXT_RECAPTCHA_SITE_KEY: process.env.NEXT_RECAPTCHA_SITE_KEY || process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || "",
  },
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 85],
    remotePatterns: [
      { protocol: "https", hostname: apiHost, pathname: "/storage/**" },
      { protocol: "http", hostname: apiHost, pathname: "/storage/**" },
      // YouTube thumbnails for CMS videos.
      { protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" },
      { protocol: "https", hostname: "img.youtube.com", pathname: "/vi/**" },
    ],
  },
  // Old URLs of renamed pages, kept working for existing links and search results.
  async redirects() {
    return [
      { source: "/about", destination: "/about-us", statusCode: 301 },
      { source: "/terms", destination: "/terms-and-conditions", statusCode: 301 },
      { source: "/privacy", destination: "/privacy-policy", statusCode: 301 },
      // The CMS (sitemap, preview links) uses /news for News & events.
      { source: "/news", destination: "/news-events", statusCode: 301 },
      { source: "/news/:slug", destination: "/news-events/:slug", statusCode: 301 },
    ];
  },
  experimental: {
    // The hosting build sandbox kills the Node.js process Turbopack starts to run Tailwind
    // ("node process exited before we could connect to it"); worker threads need no extra process.
    turbopackPluginRuntimeStrategy: "workerThreads",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
