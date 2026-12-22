import type { TocItem } from "@/lib/toc";

/**
 * A news story or blog article. CMS posts (see `lib/posts.ts`) carry only the
 * basics plus `html`; the structured body fields remain for hand-written posts.
 */
export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  /** ISO date, used for sorting and <time>. */
  date: string;
  /** Content type (News, Event, Press): drives the filter chips and the card labels. */
  category?: string;
  image?: { src: string; alt: string; position?: string };
  readTime?: string;
  /** Blog article author (from the CMS); without one the article shows the team byline. */
  author?: { name: string; role?: string; photo?: string };
  /**
   * Set for event posts (type "event"), with the details the admin filled in.
   * `tickets`: ticket / registration link.
   */
  event?: { when?: string; city?: string; venue?: string; stand?: string; timings?: string; tickets?: string };
  /** Sanitised article HTML from the CMS (headings carry anchor ids); replaces lead / body / figure / quote. */
  html?: string;
  /** The article's <h2>–<h4> headings, for the "In this article" sidebar. */
  toc?: TocItem[];
  lead?: string;
  body?: { heading?: string; paragraphs: string[] }[];
  figure?: { src: string; caption: string };
  quote?: { text: string; by: string };
};

export const formatDate = (iso: string) => new Date(`${iso.slice(0, 10)}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
