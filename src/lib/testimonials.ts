import { cacheLife } from "next/cache";
import { api } from "@/lib/api";
import type { Testimonial } from "@/components/ui/TestimonialCard";

/** `GET /testimonials` item (see the API's OpenAPI spec at /docs). */
export type ApiTestimonial = {
  id: number;
  quote: string;
  author: {
    name: string;
    title: string | null;
    organisation: string | null;
    /** Ready-made "title, organisation" line when the editor set one. */
    byline: string | null;
    photo: { url: string; alt: string } | null;
  };
  /** Customer's brand logo. */
  brand?: { url: string; alt: string | null } | null;
  /** Star rating, 1–5. */
  rating?: number | null;
  sort_order: number;
};

async function fetchTestimonials(): Promise<ApiTestimonial[]> {
  "use cache";
  cacheLife("minutes");
  const { data } = await api<{ data: ApiTestimonial[] }>("testimonials");
  return [...data].sort((a, b) => a.sort_order - b.sort_order);
}

/** Wrap in curly quotes unless the editor already quoted it. */
const quoted = (q: string) => {
  const s = q.trim();
  return /^["“]/.test(s) ? s : `“${s}”`;
};

/** Whole stars, 1–5; undefined when unset or out of range. */
const toRating = (r: number | null | undefined) => {
  const n = Math.round(Number(r));
  return n >= 1 && n <= 5 ? n : undefined;
};

/**
 * Alt text for the brand logo. The CMS fills a logo's alt with the author's name, which
 * would misname the brand, so that falls back to the organisation (or none: the byline
 * next to it already names the company).
 */
function brandAlt(brand: NonNullable<ApiTestimonial["brand"]>, author: ApiTestimonial["author"]): string {
  const alt = brand.alt?.trim();
  return alt && alt !== author.name.trim() ? alt : (author.organisation?.trim() ?? "");
}

const toCard = ({ quote, author, brand, rating }: ApiTestimonial): Testimonial => ({
  quote: quoted(quote),
  name: author.name,
  role: author.byline || [author.title, author.organisation].filter(Boolean).join(", ") || undefined,
  photo: author.photo?.url,
  logo: brand?.url ? { src: brand.url, alt: brandAlt(brand, author) } : undefined,
  rating: toRating(rating),
});

/** Published testimonials as cards (the first `limit`, or all); [] when none or the API is unreachable. */
export async function getTestimonialCards(limit?: number): Promise<Testimonial[]> {
  try {
    return (await fetchTestimonials()).slice(0, limit).map(toCard);
  } catch (err) {
    console.error("Failed to load testimonials", err);
    return [];
  }
}
