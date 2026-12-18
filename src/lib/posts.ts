import { cacheLife } from "next/cache";
import { api, ApiError } from "@/lib/api";
import type { Post } from "@/lib/media";
import type { ApiSeo } from "@/lib/seo";
import { withHeadingAnchors } from "@/lib/toc";

/** `GET /news` or `GET /blog` item (the API's `Post` schema, see /docs). */
export type ApiPost = {
  id: number;
  slug: string;
  title: string;
  /** `YYYY-MM-DD`. */
  date: string;
  excerpt: string | null;
  image: { url: string; alt: string } | null;
  /** News only: the content type (News, Event, Press). */
  type?: { id: number; slug: string; name: string } | null;
};

/** `GET /news/{slug}` or `GET /blog/{slug}`. */
export type ApiPostDetail = ApiPost & {
  /** Sanitised HTML. */
  content: string | null;
  /** News only: details for an event post (any field may be empty). */
  event?: { dates: string | null; venue: string | null; stand: string | null; timings: string | null } | null;
  seo?: ApiSeo | null;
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
  category: p.type?.name?.trim() || undefined,
});

/**
 * Filter chips for a collection: the content types its posts use, in the CMS's type
 * order (News, Event, Press). [] when no post has a type, which hides the chips.
 */
export async function getPostFilters(kind: PostKind): Promise<string[]> {
  try {
    const types = new Map<string, number>();
    for (const p of await fetchPosts(kind)) {
      const name = p.type?.name?.trim();
      if (name && !types.has(name)) types.set(name, p.type!.id);
    }
    return [...types].sort((a, b) => a[1] - b[1]).map(([name]) => name);
  } catch {
    return []; // getPosts already logs the failure
  }
}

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
    const content = data.content?.trim();
    const { html, toc } = content ? withHeadingAnchors(content) : { html: undefined, toc: [] };
    const t = (s: string | null | undefined) => s?.trim() || undefined;
    const ev = data.event;
    return {
      post: {
        ...toPost(data),
        html,
        toc,
        readTime: kind === "blog" && html ? readTime(html) : undefined,
        // Event posts get the event sidebar (with whatever details are filled in); the rest get the contents list.
        event:
          data.type?.slug === "event"
            ? { when: t(ev?.dates), venue: t(ev?.venue), stand: t(ev?.stand), timings: t(ev?.timings) }
            : undefined,
      },
      seo: data.seo ?? null,
    };
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}
