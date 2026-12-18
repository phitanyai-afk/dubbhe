/** One heading of an article's table of contents. */
export type TocItem = { id: string; text: string; level: 2 | 3 | 4 };

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

/** Heading markup → plain text (tags stripped, common entities decoded). */
function plainText(html: string): string {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
      if (e[0] === "#") {
        const code = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
        return Number.isFinite(code) ? String.fromCodePoint(code) : m;
      }
      return ENTITIES[e.toLowerCase()] ?? m;
    })
    .replace(/\s+/g, " ")
    .trim();
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

/**
 * Gives every <h2>–<h4> in CMS article HTML an anchor id (keeping one the editor set) and
 * returns the headings as a table of contents. Empty headings are left out of the list.
 */
export function withHeadingAnchors(html: string): { html: string; toc: TocItem[] } {
  const toc: TocItem[] = [];
  const used = new Set<string>();
  const out = html.replace(/<h([2-4])(\s[^>]*)?>([\s\S]*?)<\/h\1>/gi, (whole, lvl: string, attrs: string | undefined, inner: string) => {
    const text = plainText(inner);
    if (!text) return whole;
    const existing = attrs?.match(/\sid\s*=\s*["']([^"']+)["']/i)?.[1];
    let id = existing ?? (slugify(text) || "section");
    if (!existing) {
      const base = id;
      for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    }
    used.add(id);
    toc.push({ id, text, level: Number(lvl) as TocItem["level"] });
    return existing ? whole : `<h${lvl} id="${id}"${attrs ?? ""}>${inner}</h${lvl}>`;
  });
  return { html: out, toc };
}
