import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCustomPage, getCustomPageSlugs, pageMetadata } from "@/lib/pages";
import { getBannerHero } from "@/lib/banners";
import { withHeadingAnchors } from "@/lib/toc";
import { PageHero } from "@/components/inner/PageHero";
import { CtaBanner } from "@/components/inner/CtaBanner";
import { RichText } from "@/components/ui/RichText";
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
  const { html, toc } = content ? withHeadingAnchors(content) : { html: "", toc: [] };
  // A contents list only helps once there are a few sections.
  const contents = toc.filter((h) => h.level === 2);
  const showContents = contents.length >= 2;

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

      {html && (
        <section className="bg-white">
          <div className={showContents ? "container-x grid gap-12 py-16 md:py-24 lg:grid-cols-[280px_1fr] lg:gap-24" : "container-x py-16 md:py-24"}>
            {showContents && (
              <nav aria-label="On this page" className="lg:sticky lg:top-28 lg:self-start">
                <p className="font-sans text-xs leading-4 font-semibold tracking-[1.5px] text-brand uppercase">On this page</p>
                <ol className="mt-4 flex flex-col gap-2.5 border-l border-black/10">
                  {contents.map((h) => (
                    <li key={h.id}>
                      <a href={`#${h.id}`} className="-ml-px block border-l border-transparent pl-4 font-sans text-sm leading-5 text-black/65 hover:border-brand hover:text-ink">
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}
            <RichText
              html={html}
              className="max-w-[760px] gap-5 text-black/80 md:leading-[30px] [&_blockquote]:border-l-[3px] [&_blockquote]:border-brand [&_blockquote]:pl-7 [&_h2,&_h3,&_h4]:scroll-mt-28"
            />
          </div>
        </section>
      )}

      <CtaBanner />
    </>
  );
}
