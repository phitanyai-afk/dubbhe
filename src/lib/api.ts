/**
 * Single entry point for back-end calls. Every request goes to
 * NEXT_PUBLIC_API_BASE_URL (set in .env); pass paths relative to it,
 * e.g. `api("enquiries", { method: "POST", body: data })`.
 *
 * NEXT_PUBLIC_ vars are inlined at build time, so rebuild after changing it.
 */
const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://dubhemerak.phitanydev.in/api/v1/"
).replace(/\/+$/, "") + "/";

export class ApiError extends Error {
  constructor(
    public status: number,
    public data: unknown,
  ) {
    super(`API request failed with status ${status}`);
  }
}

/**
 * The API says the requested resource lives elsewhere: an HTTP 3xx with a `Location`, or a
 * JSON body with `redirect_url` / `redirect: { url, status }`. `location` may be an API URL,
 * a site URL or a path; `lib/redirects.ts` turns it into a site route.
 */
export class ApiRedirect extends ApiError {
  constructor(
    public location: string,
    /** 301/308 permanent, 302/303/307 temporary. */
    public redirectStatus: number,
  ) {
    super(redirectStatus, { location });
    this.message = `API redirected (${redirectStatus}) to ${location}`;
  }
}

/** An `ApiRedirect` as plain data (see `captureRedirect`). */
export type RedirectMarker = { __apiRedirect: { location: string; status: number } };

/**
 * For use inside a `"use cache"` function: returns an `ApiRedirect` as data instead of
 * throwing it, because errors don't survive the cache boundary (callers would only see
 * Next's generic render error). Pair with `throwIfRedirect` outside the cache.
 */
export async function captureRedirect<T>(load: () => Promise<T>): Promise<T | RedirectMarker> {
  try {
    return await load();
  } catch (err) {
    if (err instanceof ApiRedirect) return { __apiRedirect: { location: err.location, status: err.redirectStatus } };
    throw err;
  }
}

/** Re-throws a redirect captured by `captureRedirect`; otherwise returns the value. */
export function throwIfRedirect<T>(value: T | RedirectMarker): T {
  if (value && typeof value === "object" && "__apiRedirect" in value) {
    throw new ApiRedirect(value.__apiRedirect.location, value.__apiRedirect.status);
  }
  return value as T;
}

/** A redirect announced in a JSON body, if any. */
export function bodyRedirect(data: unknown): { url: string; status: number } | null {
  if (!data || typeof data !== "object") return null;
  const d = data as { redirect_url?: unknown; redirect?: unknown; redirect_status?: unknown };
  const r = d.redirect && typeof d.redirect === "object" ? (d.redirect as { url?: unknown; status?: unknown }) : null;
  const url = typeof d.redirect_url === "string" ? d.redirect_url : typeof d.redirect === "string" ? d.redirect : typeof r?.url === "string" ? r.url : null;
  if (!url?.trim()) return null;
  const status = Number(r?.status ?? d.redirect_status);
  return { url: url.trim(), status: [301, 302, 303, 307, 308].includes(status) ? status : 301 };
}

type ApiOptions = Omit<RequestInit, "body"> & { body?: unknown };

export function apiUrl(path: string): string {
  return new URL(path.replace(/^\/+/, ""), API_BASE_URL).toString();
}

/**
 * The API host drops requests with a 5xx (database connection errors) when many arrive
 * at once — as they do during a build. GETs are safe to repeat, so they are retried with
 * a growing, jittered backoff (so parallel build workers don't retry in lockstep);
 * other methods are never retried.
 */
const GET_RETRY_DELAYS_MS = [500, 1500, 4000];

export async function api<T = unknown>(path: string, options: ApiOptions = {}): Promise<T> {
  const { body, headers, ...rest } = options;
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;
  const isGet = (rest.method ?? "GET").toUpperCase() === "GET";

  // `attempt` is sent as a header so each retry is a distinct request: Next.js otherwise
  // dedupes identical fetches in a render and would hand back the failed response.
  const send = (attempt = 0) =>
    fetch(apiUrl(path), {
      ...rest,
      headers: {
        Accept: "application/json",
        ...(attempt ? { "X-Retry-Attempt": String(attempt) } : {}),
        ...(body !== undefined && !isForm ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
      body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
      // GETs see redirects instead of silently following them, so pages can redirect the visitor.
      ...(isGet && { redirect: "manual" as const }),
    });

  let res = await send();
  for (const [i, delay] of (isGet ? GET_RETRY_DELAYS_MS : []).entries()) {
    if (res.status < 500) break;
    await new Promise((r) => setTimeout(r, delay * (0.5 + Math.random())));
    res = await send(i + 1);
  }

  if (isGet && res.status >= 300 && res.status < 400) {
    const location = res.headers.get("location");
    if (location) throw new ApiRedirect(new URL(location, apiUrl(path)).toString(), res.status);
  }

  const text = await res.text();
  let data: unknown = text;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {}

  const moved = isGet ? bodyRedirect(data) : null;
  if (moved) throw new ApiRedirect(moved.url, moved.status);
  if (!res.ok) throw new ApiError(res.status, data);
  return data as T;
}
