import { navLinks, type NavChild, type NavItem } from "@/lib/content";
import { getPublishedProducts, type ProductFamilyKey } from "@/lib/product-lines";
import { getPublishedTechnologies } from "@/lib/technologies";

/** Dropdown headings per product family; unknown families use the API's label. */
const familyHeading: Record<ProductFamilyKey, string> = {
  dubhe_merak: "Dubhe Merak · Wastewater",
  dubhe_richus: "Dubhe Richus · Domestic water",
};

/** Menu entries get one line of copy: the first sentence of a longer description. */
const firstSentence = (text: string | null | undefined) => {
  const t = text?.trim();
  if (!t) return undefined;
  return t.match(/^.+?[.!?](?=\s|$)/)?.[0] ?? t;
};

/**
 * Primary navigation with the Technology dropdown built from `GET /technologies` and
 * the Products dropdown from `GET /products` (grouped by family, in display order).
 * A menu with nothing published, or whose API is unreachable, becomes a plain link.
 */
export async function getNavLinks(): Promise<NavItem[]> {
  const [products, technologies] = await Promise.all([getPublishedProducts(), getPublishedTechnologies()]);

  const techItems: NavChild[] = technologies.map((t) => ({
    label: t.title,
    href: `/technology/${t.slug}`,
    description: firstSentence(t.tagline) ?? firstSentence(t.short_description),
  }));

  const families = new Map<string, { label: string; items: NavChild[] }>();
  for (const p of products) {
    const group = families.get(p.family.key) ?? { label: familyHeading[p.family.key] ?? p.family.label, items: [] };
    group.items.push({ label: p.name, href: `/products/${p.slug}`, description: firstSentence(p.short_description) });
    families.set(p.family.key, group);
  }

  const groupsFor: Record<string, NavItem["groups"]> = {
    "/technology": techItems.length ? [{ items: techItems }] : undefined,
    "/products": families.size ? [...families.values()] : undefined,
  };

  return navLinks.map((link) => {
    if (!(link.href in groupsFor)) return link;
    const groups = groupsFor[link.href];
    // No dropdown without entries; the footer link would only repeat the item itself.
    return groups ? { ...link, groups } : { label: link.label, href: link.href };
  });
}
