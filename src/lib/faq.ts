import { cacheLife } from "next/cache";
import { api } from "@/lib/api";

/** `GET /faqs` item (see the API's OpenAPI spec at /docs). */
export type ApiFaq = {
  id: number;
  question: string;
  /** Plain text; line breaks are kept. */
  answer: string;
  sort_order: number;
};

export type Faq = { id: number; question: string; answer: string };

async function fetchFaqs(): Promise<ApiFaq[]> {
  "use cache";
  cacheLife("minutes");
  const { data } = await api<{ data: ApiFaq[] }>("faqs");
  return [...data].sort((a, b) => a.sort_order - b.sort_order);
}

/** Active FAQs in display order; [] when none or the API is unreachable. */
export async function getFaqs(): Promise<Faq[]> {
  try {
    return (await fetchFaqs())
      .map((f) => ({ id: f.id, question: f.question.trim(), answer: f.answer.trim() }))
      .filter((f) => f.question && f.answer);
  } catch (err) {
    console.error("Failed to load FAQs", err);
    return [];
  }
}
