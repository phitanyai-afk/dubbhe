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
  /** Drives the filter chips; CMS posts have none. */
  category?: string;
  image?: { src: string; alt: string; position?: string };
  readTime?: string;
  /** `tickets`: external ticket / registration link ("#" until the client supplies it). */
  event?: { when: string; city: string; venue: string; stand: string; timings: string; tickets: string };
  /** Sanitised article HTML from the CMS; replaces lead / body / figure / quote. */
  html?: string;
  lead?: string;
  body?: { heading?: string; paragraphs: string[] }[];
  figure?: { src: string; caption: string };
  quote?: { text: string; by: string };
};

export const formatDate = (iso: string) => new Date(`${iso.slice(0, 10)}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
