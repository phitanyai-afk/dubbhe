import { cacheLife } from "next/cache";
import { api, ApiError } from "@/lib/api";
import type { Post } from "@/lib/media";

/** `GET /news` or `GET /blog` item (the API's `Post` schema, see /docs). */
export type ApiPost = {
  id: number;
  slug: string;
  title: string;
  /** `YYYY-MM-DD`. */
  date: string;
  excerpt: string | null;
  image: { url: string; alt: string } | null;
};

/** `GET /news/{slug}` or `GET /blog/{slug}`. */
export type ApiPostDetail = ApiPost & {
  /** Sanitised HTML. */
  content: string | null;
  seo?: {
    title: string;
    description: string | null;
    keywords: string | null;
    robots: string;
    open_graph: { title: string; description: string | null; image: string | null };
    json_ld: Record<string, unknown> | null;
  } | null;
  updated_at?: string | null;
};

/** The two post collections, by their API path. */
export type PostKind = "news" | "blog";

type Page = { data: ApiPost[]; meta?: { last_page?: number } };

/** Hard stop so a misbehaving `last_page` can't fan out into hundreds of requests. */
const MAX_PAGES = 10;

async function fetchPosts(kind: PostKind): Promise<ApiPost[]> {
  "use cache";
  cacheLife("minutes");
  // Newest first, 12 per page: fetch the first page, then the rest in parallel.
  const first = await api<Page>(`${kind}?page=1`);
  const lastPage = Math.min(first.meta?.last_page ?? 1, MAX_PAGES);
  const rest = await Promise.all(Array.from({ length: lastPage - 1 }, (_, i) => api<Page>(`${kind}?page=${i + 2}`)));
  return [first, ...rest].flatMap((p) => p.data);
}

const toPost = (p: ApiPost): Post => ({
  slug: p.slug,
  title: p.title,
  excerpt: p.excerpt?.trim() ?? "",
  date: p.date,
  image: p.image ? { src: p.image.url, alt: p.image.alt } : undefined,
});

/** Every published post of a collection, newest first; [] when none or the API is unreachable. */
export async function getPosts(kind: PostKind): Promise<Post[]> {
  try {
    return (await fetchPosts(kind)).map(toPost);
  } catch (err) {
    console.error(`Failed to load ${kind} posts`, err);
    return [];
  }
}

/** Estimated reading time of article HTML, e.g. "4 min read" (about 200 words a minute). */
function readTime(html: string): string {
  const words = html.replace(/<[^>]*>/g, " ").split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} min read`;
}

/**
 * One published post (with its SEO block), or null when the API doesn't know the slug.
 * Other failures throw, so a revalidation during an API outage keeps the last good page
 * instead of caching a 404. Blog articles get a reading time, which also switches the
 * article template to its "article" wording.
 */
export async function getPost(kind: PostKind, slug: string): Promise<{ post: Post; seo: ApiPostDetail["seo"] } | null> {
  "use cache";
  cacheLife("minutes");
  try {
    const { data } = await api<{ data: ApiPostDetail }>(`${kind}/${encodeURIComponent(slug)}`);
    const html = data.content?.trim() || undefined;
    return {
      post: { ...toPost(data), html, readTime: kind === "blog" && html ? readTime(html) : undefined },
      seo: data.seo ?? null,
    };
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}
