import { cacheLife } from "next/cache";
import { api } from "@/lib/api";
import { getProductDetail } from "@/lib/product-detail";
import { productLines, shade, type Product, type ProductLine } from "@/lib/content";
import type { ProductCardData } from "@/components/product/ProductCards";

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
  /** Product logo (not in the OpenAPI spec; an image object like `image`, or a bare URL). */
  logo?: { url: string; alt?: string | null } | string | null;
  sort_order: number;
  /** The technology the product is built on. */
  technology: { id: number; slug: string; title: string } | null;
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
 * The API decides which products show, their order, name, copy, image and features.
 * Art direction the API has no fields for (gradient, overlay, focal points)
 * comes from the matching local entry by slug, when there is one. Product copy never
 * falls back to local text: what the admin leaves empty stays empty.
 */
/** The product's CMS logo; undefined when none is uploaded (the name is shown instead). */
function toLogo(p: ApiProduct): Product["logo"] {
  const url = typeof p.logo === "string" ? p.logo : p.logo?.url;
  if (!url?.trim()) return undefined;
  const alt = typeof p.logo === "object" && p.logo?.alt?.trim();
  return { src: url.trim(), alt: alt || p.name };
}

function toProduct(p: ApiProduct, features: string[]): Product {
  const local = localBySlug.get(p.slug);
  const apiImage = p.image?.url ?? p.banner_url;

  return {
    slug: p.slug,
    name: p.name,
    href: `/products/${p.slug}`,
    description: p.short_description?.trim() ?? "",
    features,
    // Dubhe Richus logos sit on a white chip, with the model name still shown (per the design).
    logo: (() => {
      const logo = toLogo(p);
      return logo && p.family.key === "dubhe_richus" ? { ...logo, chip: true } : logo;
    })(),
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
 * Feature titles per product slug, from `GET /products/{slug}` (the listing has no features).
 * A product whose details fail to load just shows no features.
 */
async function getFeatureTitles(products: ApiProduct[]): Promise<Map<string, string[]>> {
  const entries = await Promise.all(
    products.map(async (p): Promise<[string, string[]]> => {
      try {
        const detail = await getProductDetail(p.slug);
        return [p.slug, (detail?.features ?? []).map((f) => f.title?.trim()).filter((t): t is string => !!t)];
      } catch (err) {
        console.error(`Failed to load features for product "${p.slug}"`, err);
        return [p.slug, []];
      }
    }),
  );
  return new Map(entries);
}

/**
 * Cards for the products built on a technology (its page's "systems" section), in display
 * order: image, name and key features (or, without features, the short description), all
 * from the CMS. [] when none or the API is unreachable.
 */
export async function getProductCardsForTechnology(technologySlug: string): Promise<ProductCardData[]> {
  const products = (await getPublishedProducts()).filter((p) => p.technology?.slug === technologySlug);
  const features = await getFeatureTitles(products);
  return products.map((p) => {
    const src = p.image?.url ?? p.banner_url;
    return {
      name: p.name,
      spec: features.get(p.slug)?.join(" · ") || p.short_description?.trim() || "",
      href: `/products/${p.slug}`,
      image: src ? { src, alt: p.image?.alt || p.name } : undefined,
    };
  });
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

  const features = await getFeatureTitles(products);

  return productLines
    .map((line) => ({
      ...line,
      products: products
        .filter((p) => lineIdByFamily[p.family.key] === line.id)
        .map((p) => toProduct(p, features.get(p.slug) ?? [])),
    }))
    .filter((line) => line.products.length > 0);
}
