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

export async function api<T = unknown>(path: string, options: ApiOptions = {}): Promise<T> {
  const { body, headers, ...rest } = options;
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;

  const res = await fetch(apiUrl(path), {
    ...rest,
    headers: {
      Accept: "application/json",
      ...(body !== undefined && !isForm ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
  });

  const text = await res.text();
  let data: unknown = text;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {}

  if (!res.ok) throw new ApiError(res.status, data);
  return data as T;
}
