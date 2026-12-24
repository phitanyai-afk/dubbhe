import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCustomPage, getCustomPageSlugs, pageMetadata } from "@/lib/pages";
import { getBannerHero } from "@/lib/banners";
import { PageHero } from "@/components/inner/PageHero";
import { CtaBanner } from "@/components/inner/CtaBanner";
import { CmsArticle } from "@/components/inner/CmsArticle";
import { JsonLd } from "@/components/seo/JsonLd";
import { followApiRedirect, unlessRedirected } from "@/lib/redirects";

/**
 * Custom pages added in the CMS (Pages module, not system pages), at `/{slug}`. Fixed routes
 * (about-us, contact, ...) take precedence over this one, and system pages 404 here.
 */

/** Cache Components needs at least one param; this one 404s until a custom page is published. */
const PLACEHOLDER = "__no-custom-pages__";

export async function generateStaticParams() {
  const slugs = await getCustomPageSlugs();
  return (slugs.length ? slugs : [PLACEHOLDER]).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  if (slug === PLACEHOLDER) return {};
  const page = await unlessRedirected(getCustomPage(slug));
  if (!page) return {};
  return pageMetadata(page, { path: `/${slug}`, title: page.title, description: page.excerpt?.trim() || undefined });
}

export default async function CustomPage({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  if (slug === PLACEHOLDER) notFound();

  const [page, banner] = await Promise.all([followApiRedirect(getCustomPage(slug)), getBannerHero(slug)]);
  if (!page) notFound();

  const content = page.content?.trim();

  return (
    <>
      <JsonLd data={page.seo?.json_ld} />
      <PageHero
        compact
        image={banner.image}
        crumbs={[{ label: "Home", href: "/" }, { label: page.title }]}
        title={banner.heading ?? page.title}
        description={banner.subheading ?? (page.excerpt?.trim() || undefined)}
      />

      {content && <CmsArticle content={content} />}

      <CtaBanner />
    </>
  );
}
