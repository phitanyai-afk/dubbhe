import { cacheLife } from "next/cache";
import { api } from "@/lib/api";
import { productLines, richusLogo, shade, type Product, type ProductLine } from "@/lib/content";

export type ProductFamilyKey = "dubhe_merak" | "dubhe_richus";

/** `GET /products` item (see the API's OpenAPI spec at /docs). */
export type ApiProduct = {
  id: number;
  slug: string;
  name: string;
  family: { key: ProductFamilyKey; label: string };
  short_description: string | null;
  banner_url: string | null;
  image: { url: string; alt: string } | null;
  sort_order: number;
  sectors: { id: number; title: string }[];
};

/** API family key → local product line (which carries the section heading copy). */
const lineIdByFamily: Record<ProductFamilyKey, string> = {
  dubhe_merak: "dubhe-merak",
  dubhe_richus: "dubhe-richus",
};

async function fetchProducts(): Promise<ApiProduct[]> {
  "use cache";
  cacheLife("minutes");
  const { data } = await api<{ data: ApiProduct[] }>("products");
  return [...data].sort((a, b) => a.sort_order - b.sort_order);
}

/** Every published product in display order; [] when none or the API is unreachable. */
export async function getPublishedProducts(): Promise<ApiProduct[]> {
  try {
    return await fetchProducts();
  } catch (err) {
    console.error("Failed to load products", err);
    return [];
  }
}

/** Slugs of every published product; [] when none or the API is unreachable. */
export async function getProductSlugs(): Promise<string[]> {
  return (await getPublishedProducts()).map((p) => p.slug);
}

const localBySlug = new Map(productLines.flatMap((l) => l.products).map((p) => [p.slug, p]));

/**
 * The API decides which products show, their order, name, copy, image and sectors.
 * Art direction the API has no fields for (logo, gradient, overlay, focal points)
 * comes from the matching local entry by slug, when there is one.
 */
function toProduct(p: ApiProduct): Product {
  const local = localBySlug.get(p.slug);
  const apiImage = p.image?.url ?? p.banner_url;

  return {
    slug: p.slug,
    name: p.name,
    href: `/products/${p.slug}`,
    description: p.short_description ?? local?.description ?? "",
    tags: p.sectors.length ? p.sectors.map((s) => s.title) : (local?.tags ?? []),
    logo: local?.logo ?? (p.family.key === "dubhe_richus" ? richusLogo : undefined),
    showName: local ? local.showName : true,
    align: local?.align,
    gradient: local?.gradient ?? shade,
    // A CMS image replaces the local one; local focal points / overlay only fit the local photo.
    ...(apiImage
      ? { image: { src: apiImage, alt: p.image?.alt ?? p.name } }
      : local
        ? { image: local.image, overlay: local.overlay }
        : { image: { src: "", alt: "" } }),
  };
}

/**
 * Product lines (homepage and /products) built from `GET /products`. Only API products are shown:
 * no published products (or an unreachable API) means no product sections.
 */
export async function getProductLines(): Promise<ProductLine[]> {
  let products: ApiProduct[];
  try {
    products = await fetchProducts();
  } catch (err) {
    console.error("Failed to load products", err);
    return [];
  }

  return productLines
    .map((line) => ({
      ...line,
      products: products.filter((p) => lineIdByFamily[p.family.key] === line.id).map(toProduct),
    }))
    .filter((line) => line.products.length > 0);
}
