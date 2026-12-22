import { permanentRedirect, redirect } from "next/navigation";
import { ApiRedirect } from "@/lib/api";

const API_BASE = new URL(process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://dubhemerak.phitanydev.in/api/v1/");

/** API collection → this site's route for its detail pages. */
const ROUTE_BY_RESOURCE: Record<string, string> = {
  products: "/products",
  "case-studies": "/case-studies",
  technologies: "/technology",
  news: "/news-events",
  blog: "/blog",
};

/** CMS page slugs / paths whose route differs on this site. */
const PAGE_ROUTES: Record<string, string> = { home: "/", news: "/news-events" };

/**
 * Where on this site an API redirect target points: an API URL is mapped to the page that
 * shows that resource; a site URL or path keeps its path (and query/hash). null when it
 * can't be mapped (e.g. an unknown API resource).
 */
export function sitePathFor(location: string): string | null {
  let url: URL;
  try {
    url = new URL(location, API_BASE);
  } catch {
    return null;
  }
  const apiPrefix = API_BASE.pathname.replace(/\/+$/, "");
  // An API URL (matched by path, since the API may answer with another of its hostnames).
  if (url.pathname.startsWith(`${apiPrefix}/`)) {
    const [resource, slug] = url.pathname.slice(apiPrefix.length + 1).split("/");
    if (resource === "pages" && slug) return PAGE_ROUTES[slug] ?? `/${slug}`;
    const base = ROUTE_BY_RESOURCE[resource];
    return base && slug ? `${base}/${slug}` : null;
  }
  // A site URL (on whichever host the CMS has configured) or a bare path.
  const path = url.pathname.replace(/^\/news(?=\/|$)/, "/news-events");
  return `${PAGE_ROUTES[path.slice(1)] ?? path}${url.search}${url.hash}`;
}

/**
 * Awaits a detail-page data call; if the API redirected it, sends the visitor to the mapped
 * route instead (308 for a permanent API redirect, 307 otherwise). Other errors pass through.
 */
export async function followApiRedirect<T>(load: Promise<T>): Promise<T> {
  try {
    return await load;
  } catch (err) {
    if (!(err instanceof ApiRedirect)) throw err;
    const to = sitePathFor(err.location);
    if (!to) throw err;
    if (err.redirectStatus === 301 || err.redirectStatus === 308) permanentRedirect(to);
    redirect(to);
  }
}

/** For `generateMetadata`: a redirected resource has no metadata of its own (the page redirects). */
export async function unlessRedirected<T>(load: Promise<T>): Promise<T | null> {
  try {
    return await load;
  } catch (err) {
    if (err instanceof ApiRedirect) return null;
    throw err;
  }
}
