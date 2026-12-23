import { NextResponse, type NextRequest } from "next/server";
import { apiUrl, bodyRedirect } from "@/lib/api";
import { apiPathFor, sitePathFor } from "@/lib/redirects";

/**
 * Old URLs that the CMS redirects, answered with a real 301/302 before anything renders.
 * The pages can't do this reliably themselves: the first visit to a URL that wasn't prebuilt
 * is streamed, so its 200 status is already sent by the time the API reports the redirect.
 */

const TIMEOUT_MS = 3000;
const TTL_MS = 60_000;
const MAX_ENTRIES = 1000;

type Target = { to: string; status: 301 | 302 } | null;

/** Best effort, per server instance: spares the API a lookup on every page view. */
const cache = new Map<string, { target: Target; expires: number }>();

async function lookUp(apiPath: string): Promise<Target> {
  const hit = cache.get(apiPath);
  if (hit && hit.expires > Date.now()) return hit.target;

  const res = await fetch(apiUrl(apiPath), {
    headers: { Accept: "application/json" },
    redirect: "manual",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  // An outage says nothing about redirects; let the page deal with it and ask again next time.
  if (res.status >= 500 || res.status === 429) return null;

  const header = res.status >= 300 && res.status < 400 ? res.headers.get("location") : null;
  const moved = header
    ? { url: new URL(header, apiUrl(apiPath)).toString(), status: res.status }
    : res.ok || res.status === 404 || res.status === 410
      ? bodyRedirect(await res.json().catch(() => null))
      : null;
  const to = moved && sitePathFor(moved.url);
  const target: Target = to ? { to, status: moved.status === 301 || moved.status === 308 ? 301 : 302 } : null;

  if (cache.size >= MAX_ENTRIES) cache.clear();
  cache.set(apiPath, { target, expires: Date.now() + TTL_MS });
  return target;
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const apiPath = request.method === "GET" || request.method === "HEAD" ? apiPathFor(pathname) : null;
  if (!apiPath) return NextResponse.next();

  try {
    const target = await lookUp(apiPath);
    if (target) {
      const url = new URL(target.to, request.url);
      // Keep campaign parameters etc. unless the redirect sets its own query.
      if (!url.search) url.search = search;
      if (url.pathname !== pathname) return NextResponse.redirect(url, target.status);
    }
  } catch (err) {
    console.error(`Redirect lookup failed for ${pathname}`, err);
  }
  return NextResponse.next();
}

export const config = {
  // One- and two-segment paths without a file extension; not in-app navigations or prefetches.
  matcher: [
    {
      source: "/((?!_next/|api/)[^/.]+)/:slug([^/.]+)?",
      missing: [
        { type: "header", key: "rsc" },
        { type: "header", key: "next-router-prefetch" },
      ],
    },
  ],
};
