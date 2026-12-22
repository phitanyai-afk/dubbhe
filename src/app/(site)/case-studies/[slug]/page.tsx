import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCaseStudyDetail, getCaseStudySlugs, pickImage } from "@/lib/case-studies";
import { getPublishedProducts } from "@/lib/product-lines";
import { CaseStudyDetail } from "@/components/inner/CaseStudyDetail";
import { JsonLd } from "@/components/seo/JsonLd";
import { seoMetadata } from "@/lib/seo";
import { followApiRedirect, unlessRedirected } from "@/lib/redirects";

/** Cache Components needs at least one param; this one 404s until case studies are published. */
const PLACEHOLDER = "__no-case-studies__";

export async function generateStaticParams() {
  const slugs = await getCaseStudySlugs();
  return (slugs.length ? slugs : [PLACEHOLDER]).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/case-studies/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  if (slug === PLACEHOLDER) return {};
  const cs = await unlessRedirected(getCaseStudyDetail(slug));
  if (!cs) return {};

  return seoMetadata(cs.seo, {
    path: `/case-studies/${slug}`,
    contentTitle: cs.title,
    title: `${cs.title} — case study`,
    description: cs.excerpt ?? undefined,
    image: pickImage(cs, cs.banner_image, cs.image)?.src,
    type: "article",
  });
}

export default async function CaseStudyPage({ params }: PageProps<"/case-studies/[slug]">) {
  const { slug } = await params;
  if (slug === PLACEHOLDER) notFound();

  const [cs, products] = await Promise.all([followApiRedirect(getCaseStudyDetail(slug)), getPublishedProducts()]);
  if (!cs) notFound();

  return (
    <>
      <JsonLd data={cs.seo?.json_ld} />
      <CaseStudyDetail cs={cs} products={products} />
    </>
  );
}
