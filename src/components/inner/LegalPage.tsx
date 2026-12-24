import type { ReactNode } from "react";
import { PageHero } from "@/components/inner/PageHero";
import { CmsArticle, cmsBlockStyles } from "@/components/inner/CmsArticle";
import { JsonLd } from "@/components/seo/JsonLd";
import type { BannerHero } from "@/lib/banners";
import type { ApiPageDetail } from "@/lib/pages";
import { splitSections } from "@/lib/toc";

export type LegalSection = { id: string; title: string; body: ReactNode };

/** ISO timestamp → "4 December 2026" (Indian date, wherever the server runs); null when missing or invalid. */
function formatDate(iso: string | null | undefined): string | null {
  const date = iso ? new Date(iso) : null;
  if (!date || Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
}

/** CMS HTML inside a legal section (sanitised by the API, like `RichText`). */
function CmsBody({ html }: { html: string }) {
  return (
    <div
      className={`flex flex-col gap-4 [&_h3]:font-display [&_h3]:text-xl [&_h3]:text-ink [&_h3,&_h4]:scroll-mt-28 [&_ol]:flex [&_ol]:list-decimal [&_ol]:flex-col [&_ol]:gap-2 [&_ol]:pl-5 ${cmsBlockStyles}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

const bodyStyles =
  "font-sans text-base leading-7 font-light text-black/80 [&_a]:font-medium [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-2 [&_li]:pl-1 [&_strong]:font-semibold [&_strong]:text-ink [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-5";

/**
 * Shared layout for Privacy, Terms and Cookie policy: compact navy banner,
 * a sticky contents list on desktop and readable 760px body copy.
 *
 * The copy comes from the CMS page (its `content`), one section per <h2>, once
 * it is filled in; until then (or when the API is unreachable) the built-in `sections` and
 * their `updated` date are shown.
 */
export function LegalPage({
  title,
  intro,
  updated,
  sections,
  page,
  banner = {},
  children,
}: {
  title: string;
  intro: string;
  updated: string;
  sections: LegalSection[];
  page: ApiPageDetail | null;
  /** Page banner from the CMS: photo (else a plain navy band), heading and subheading replace the built-in ones. */
  banner?: BannerHero;
  /** Shown below CMS copy, for controls an editor can't add there. */
  children?: ReactNode;
}) {
  const content = page?.content?.trim();
  const cms = content ? splitSections(content) : null;
  const shown: LegalSection[] = cms ? cms.sections.map((s) => ({ id: s.id, title: s.title, body: <CmsBody html={s.html} /> })) : sections;
  const start = cms?.start ?? 1;
  const heading = page?.title?.trim() || title;
  // The CMS date describes the CMS copy, so it's only used together with it.
  const date = content ? formatDate(page?.updated_at) : updated;
  const description = banner.subheading ?? (page?.excerpt?.trim() || page?.seo?.description?.trim() || intro);

  return (
    <>
      <JsonLd data={page?.seo?.json_ld} />
      <PageHero
        compact
        image={banner.image}
        crumbs={[{ label: "Home", href: "/" }, { label: heading }]}
        title={banner.heading ?? heading}
        description={date ? `${description} Last updated ${date}.` : description}
      />
      {content && !cms ? (
        // No <h2>s to split on: show the copy as one article.
        <CmsArticle content={content}>{children}</CmsArticle>
      ) : (
        <section className="bg-white">
          <div className="container-x grid gap-12 py-16 md:py-24 lg:grid-cols-[280px_1fr] lg:gap-24">
            <nav aria-label="On this page" className="lg:sticky lg:top-28 lg:self-start">
              <p className="font-sans text-xs leading-4 font-semibold tracking-[1.5px] text-brand uppercase">On this page</p>
              <ol className="mt-4 flex flex-col gap-2.5 border-l border-black/10">
                {shown.map((s, i) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="-ml-px block border-l border-transparent pl-4 font-sans text-sm leading-5 text-black/65 transition-colors hover:border-brand hover:text-ink">
                      {String(start + i).padStart(2, "0")} · {s.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
            <div className="legal-body flex min-w-0 max-w-[760px] flex-col gap-12">
              {cms?.lead && (
                <div className={bodyStyles}>
                  <CmsBody html={cms.lead} />
                </div>
              )}
              {shown.map((s, i) => (
                <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="scroll-mt-28">
                  <h2 id={`${s.id}-h`} className="font-display text-[clamp(1.5rem,1.2rem+1vw,2rem)] leading-tight font-normal">
                    <span className="text-brand">{String(start + i).padStart(2, "0")}</span> {s.title}
                  </h2>
                  <div className={`mt-4 flex flex-col gap-4 ${bodyStyles}`}>
                    {s.body}
                  </div>
                </section>
              ))}
              {cms && children}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
