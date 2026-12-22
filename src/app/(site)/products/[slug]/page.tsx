import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductDetail } from "@/lib/product-detail";
import { getProductLines, getProductSlugs } from "@/lib/product-lines";
import { getCaseStudyCardsForProduct } from "@/lib/case-studies";
import { ProductDetail } from "@/components/product/ProductDetail";
import { JsonLd } from "@/components/seo/JsonLd";
import { seoMetadata } from "@/lib/seo";
import { followApiRedirect, unlessRedirected } from "@/lib/redirects";

/** Cache Components needs at least one param; this one 404s until products are published. */
const PLACEHOLDER = "__no-products__";

export async function generateStaticParams() {
  const slugs = await getProductSlugs();
  return (slugs.length ? slugs : [PLACEHOLDER]).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await unlessRedirected(getProductDetail(slug));
  if (!p) return {};

  return seoMetadata(p.seo, {
    path: `/products/${slug}`,
    contentTitle: p.name,
    title: p.name,
    description: p.short_description ?? undefined,
    image: p.banner_url ?? p.image?.url,
    type: "website",
  });
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  if (slug === PLACEHOLDER) notFound();

  const [p, lines, related] = await Promise.all([followApiRedirect(getProductDetail(slug)), getProductLines(), getCaseStudyCardsForProduct(slug, 3)]);
  if (!p) notFound();

  // Published products of the same family, in display order (for the compare row).
  const siblings = lines.find((l) => l.products.some((s) => s.slug === p.slug))?.products ?? [];

  return (
    <>
      <JsonLd data={p.seo?.json_ld} />
      <ProductDetail p={p} siblings={siblings} related={related} />
    </>
  );
}
