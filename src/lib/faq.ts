import { cacheLife } from "next/cache";
import { api } from "@/lib/api";

/** `GET /faq-categories` item: a topic with its FAQs (not in the OpenAPI spec yet; shape from the live API). */
export type ApiFaqCategory = {
  id: number;
  name: string;
  slug: string;
  sort_order: number;
  faqs: {
    id: number;
    question: string;
    /** Plain text; line breaks are kept. */
    answer: string;
    sort_order: number;
  }[];
};

export type FaqGroup = {
  /** Anchor for the topic jump links. */
  id: string;
  title: string;
  items: { id: number; question: string; answer: string }[];
};

const bySortOrder = (a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order;

async function fetchFaqCategories(): Promise<ApiFaqCategory[]> {
  "use cache";
  cacheLife("minutes");
  const { data } = await api<{ data: ApiFaqCategory[] }>("faq-categories");
  return data;
}

/** FAQ topics with their questions, both in display order; topics without questions are left out. [] when none or the API is unreachable. */
export async function getFaqGroups(): Promise<FaqGroup[]> {
  try {
    return [...(await fetchFaqCategories())]
      .sort(bySortOrder)
      .map((c) => ({
        id: `faq-${c.slug || c.id}`,
        title: c.name.trim(),
        items: [...(c.faqs ?? [])]
          .sort(bySortOrder)
          .map((f) => ({ id: f.id, question: f.question.trim(), answer: f.answer.trim() }))
          .filter((f) => f.question && f.answer),
      }))
      .filter((g) => g.items.length > 0);
  } catch (err) {
    console.error("Failed to load FAQ categories", err);
    return [];
  }
}
