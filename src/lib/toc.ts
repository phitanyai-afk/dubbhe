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

export type HtmlSection = { id: string; title: string; html: string };

const VOID_TAGS = new Set(["area", "br", "col", "embed", "hr", "img", "input", "source", "track", "wbr"]);

/** True when every tag opened in the fragment is closed in it, so it can be rendered on its own. */
function isBalanced(html: string): boolean {
  const open: string[] = [];
  for (const [tag, close, name] of html.matchAll(/<(\/?)([a-z][a-z0-9]*)\b[^>]*>/gi)) {
    const t = name.toLowerCase();
    if (VOID_TAGS.has(t) || tag.endsWith("/>")) continue;
    if (!close) open.push(t);
    else if (open.pop() !== t) return false;
  }
  return open.length === 0;
}

/**
 * Splits CMS HTML into one section per <h2>, plus the `lead` before the first. When the editor
 * numbered the headings in sequence ("01 Who we are", "02 ..."), the numbers are dropped, as the
 * layout adds its own from `start`. A lone number ("24 months retention") is part of the title.
 * null when there are no <h2>s or they sit inside other elements, so the HTML can't be cut there.
 */
export function splitSections(content: string): { lead: string; start: number; sections: HtmlSection[] } | null {
  const { html, toc } = withHeadingAnchors(content);
  const headings = toc.filter((h) => h.level === 2);
  // Empty headings are dropped, matching the table of contents.
  const [lead, ...bodies] = html
    .replace(/<h2(?:\s[^>]*)?>([\s\S]*?)<\/h2>/gi, (whole, inner: string) => (plainText(inner) ? whole : ""))
    .split(/<h2(?:\s[^>]*)?>[\s\S]*?<\/h2>/i)
    .map((s) => s.trim());
  if (!headings.length || bodies.length !== headings.length || ![lead, ...bodies].every(isBalanced)) return null;

  const typed = headings.map((h) => h.text.match(/^(\d{1,2})(?:\s*[.):-]\s*|\s+)(?=\S)/));
  const start = Number(typed[0]?.[1] ?? 1);
  const numbered = headings.length > 1 && typed.every((m, i) => m && Number(m[1]) === start + i);
  return {
    lead,
    start: numbered ? start : 1,
    sections: headings.map((h, i) => ({ id: h.id, title: numbered ? h.text.slice(typed[i]![0].length) : h.text, html: bodies[i] })),
  };
}
