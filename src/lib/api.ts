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
    });

  let res = await send();
  for (const [i, delay] of (isGet ? GET_RETRY_DELAYS_MS : []).entries()) {
    if (res.status < 500) break;
    await new Promise((r) => setTimeout(r, delay * (0.5 + Math.random())));
    res = await send(i + 1);
  }

  const text = await res.text();
  let data: unknown = text;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {}

  if (!res.ok) throw new ApiError(res.status, data);
  return data as T;
}
