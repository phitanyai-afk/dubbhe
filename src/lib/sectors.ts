import { cacheLife } from "next/cache";
import { api } from "@/lib/api";
import type { IndustryItem } from "@/components/sections/Industries";

/** `GET /sectors` item (see the API's OpenAPI spec at /docs). */
export type ApiSector = {
  id: number;
  title: string;
  /** Sanitised HTML from the rich-text editor. */
  description: string;
  image: { url: string; alt: string } | null;
  sort_order: number;
};

async function fetchSectors(): Promise<ApiSector[]> {
  "use cache";
  cacheLife("minutes");
  const { data } = await api<{ data: ApiSector[] }>("sectors");
  return [...data].sort((a, b) => a.sort_order - b.sort_order);
}

const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

/** The card shows a one-line plain-text summary, so flatten the editor HTML. */
function htmlToText(html: string): string {
  return html
    .replace(/<\/(p|div|li|h\d)>|<br\s*\/?>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e: string) => {
      if (e[0] === "#") {
        const code = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
        return Number.isFinite(code) ? String.fromCodePoint(code) : m;
      }
      return entities[e.toLowerCase()] ?? m;
    })
    .replace(/\s+/g, " ")
    .trim();
}

/** Active sectors as "Industries we serve" cards; [] when none or the API is unreachable. */
export async function getIndustryItems(): Promise<IndustryItem[]> {
  try {
    return (await fetchSectors()).map((s) => ({
      title: s.title,
      body: htmlToText(s.description ?? ""),
      image: s.image ? { src: s.image.url, alt: s.image.alt } : undefined,
    }));
  } catch (err) {
    console.error("Failed to load sectors", err);
    return [];
  }
}
