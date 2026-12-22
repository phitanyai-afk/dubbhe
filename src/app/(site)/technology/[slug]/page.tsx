import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTechnologyDetail, getTechnologySlugs, toImage } from "@/lib/technologies";
import { TechnologyDetail } from "@/components/technology/TechnologyDetail";
import { JsonLd } from "@/components/seo/JsonLd";
import { seoMetadata } from "@/lib/seo";
import { getProductCardsForTechnology } from "@/lib/product-lines";
import { followApiRedirect, unlessRedirected } from "@/lib/redirects";

/** Cache Components needs at least one param; this one 404s until technologies are published. */
const PLACEHOLDER = "__no-technologies__";

export async function generateStaticParams() {
  const slugs = await getTechnologySlugs();
  return (slugs.length ? slugs : [PLACEHOLDER]).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/technology/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  if (slug === PLACEHOLDER) return {};
  const tech = await unlessRedirected(getTechnologyDetail(slug));
  if (!tech) return {};

  return seoMetadata(tech.seo, {
    path: `/technology/${slug}`,
    contentTitle: tech.title,
    title: `${tech.title} technology`,
    description: tech.short_description ?? undefined,
    image: (toImage(tech.banner, "") ?? toImage(tech.image, ""))?.src,
    type: "website",
  });
}

export default async function TechnologyPage({ params }: PageProps<"/technology/[slug]">) {
  const { slug } = await params;
  if (slug === PLACEHOLDER) notFound();

  const [tech, products] = await Promise.all([followApiRedirect(getTechnologyDetail(slug)), getProductCardsForTechnology(slug)]);
  if (!tech) notFound();

  return (
    <>
      <JsonLd data={tech.seo?.json_ld} />
      <TechnologyDetail tech={tech} products={products} />
    </>
  );
}
