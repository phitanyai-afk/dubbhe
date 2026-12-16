import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCaseStudyDetail, getCaseStudySlugs, pickImage } from "@/lib/case-studies";
import { getPublishedProducts } from "@/lib/product-lines";
import { CaseStudyDetail } from "@/components/inner/CaseStudyDetail";

/** Cache Components needs at least one param; this one 404s until case studies are published. */
const PLACEHOLDER = "__no-case-studies__";

export async function generateStaticParams() {
  const slugs = await getCaseStudySlugs();
  return (slugs.length ? slugs : [PLACEHOLDER]).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/case-studies/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  if (slug === PLACEHOLDER) return {};
  const cs = await getCaseStudyDetail(slug);
  if (!cs) return {};

  const seo = cs.seo;
  const description = seo?.description ?? cs.excerpt ?? undefined;
  const image = seo?.open_graph.image ?? pickImage(cs, cs.banner_image, cs.image)?.src;
  // The API falls back to the case study title; only a custom SEO title replaces the layout's suffix.
  const custom = seo?.title && seo.title !== cs.title;

  return {
    title: custom ? { absolute: seo.title } : `${cs.title} — case study`,
    description,
    keywords: seo?.keywords ?? undefined,
    robots: seo?.robots,
    openGraph: {
      type: "article",
      title: seo?.open_graph.title ?? cs.title,
      description: seo?.open_graph.description ?? description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function CaseStudyPage({ params }: PageProps<"/case-studies/[slug]">) {
  const { slug } = await params;
  if (slug === PLACEHOLDER) notFound();

  const [cs, products] = await Promise.all([getCaseStudyDetail(slug), getPublishedProducts()]);
  if (!cs) notFound();

  return (
    <>
      {cs.seo?.json_ld && (
        <script
          type="application/ld+json"
          // Escape "<" so the JSON can't close the script tag.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(cs.seo.json_ld).replace(/</g, "\\u003c") }}
        />
      )}
      <CaseStudyDetail cs={cs} products={products} />
    </>
  );
}
