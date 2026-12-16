import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTechnologyDetail, getTechnologySlugs, toImage } from "@/lib/technologies";
import { TechnologyDetail } from "@/components/technology/TechnologyDetail";

/** Cache Components needs at least one param; this one 404s until technologies are published. */
const PLACEHOLDER = "__no-technologies__";

export async function generateStaticParams() {
  const slugs = await getTechnologySlugs();
  return (slugs.length ? slugs : [PLACEHOLDER]).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/technology/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  if (slug === PLACEHOLDER) return {};
  const tech = await getTechnologyDetail(slug);
  if (!tech) return {};

  const seo = tech.seo;
  const description = seo?.description ?? tech.short_description ?? undefined;
  // The API falls back to the technology title; only a custom SEO title replaces the layout's suffix.
  const image = seo?.open_graph.image ?? (toImage(tech.banner, "") ?? toImage(tech.image, ""))?.src;
  const custom = seo?.title && seo.title !== tech.title;

  return {
    title: custom ? { absolute: seo.title } : `${tech.title} technology`,
    description,
    keywords: seo?.keywords ?? undefined,
    robots: seo?.robots,
    openGraph: {
      title: seo?.open_graph.title ?? tech.title,
      description: seo?.open_graph.description ?? description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function TechnologyPage({ params }: PageProps<"/technology/[slug]">) {
  const { slug } = await params;
  if (slug === PLACEHOLDER) notFound();

  const tech = await getTechnologyDetail(slug);
  if (!tech) notFound();

  return (
    <>
      {tech.seo?.json_ld && (
        <script
          type="application/ld+json"
          // Escape "<" so the JSON can't close the script tag.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(tech.seo.json_ld).replace(/</g, "\\u003c") }}
        />
      )}
      <TechnologyDetail tech={tech} />
    </>
  );
}
