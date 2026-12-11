import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductDetail } from "@/lib/product-detail";
import { getProductLines, getProductSlugs } from "@/lib/product-lines";
import { getCaseStudyCards } from "@/lib/case-studies";
import { ProductDetail } from "@/components/product/ProductDetail";

/** Cache Components needs at least one param; this one 404s until products are published. */
const PLACEHOLDER = "__no-products__";

export async function generateStaticParams() {
  const slugs = await getProductSlugs();
  return (slugs.length ? slugs : [PLACEHOLDER]).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProductDetail(slug);
  if (!p) return {};

  const seo = p.seo;
  const title = seo?.title || p.name;
  const description = seo?.description ?? p.short_description ?? undefined;
  const image = seo?.open_graph.image ?? p.banner_url ?? p.image?.url;

  return {
    // The CMS title is complete, so skip the layout's "— Dubhe Merak" suffix.
    title: seo?.title ? { absolute: seo.title } : p.name,
    description,
    keywords: seo?.keywords ?? undefined,
    robots: seo?.robots,
    openGraph: {
      title: seo?.open_graph.title ?? `${title} — Dubhe Merak`,
      description: seo?.open_graph.description ?? description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  if (slug === PLACEHOLDER) notFound();

  const [p, lines, related] = await Promise.all([getProductDetail(slug), getProductLines(), getCaseStudyCards(3)]);
  if (!p) notFound();

  // Published products of the same family, in display order (for the compare row).
  const siblings = lines.find((l) => l.products.some((s) => s.slug === p.slug))?.products ?? [];

  return (
    <>
      {p.seo?.json_ld && (
        <script
          type="application/ld+json"
          // Escape "<" so the JSON can't close the script tag.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(p.seo.json_ld).replace(/</g, "\\u003c") }}
        />
      )}
      <ProductDetail p={p} siblings={siblings} related={related} />
    </>
  );
}
