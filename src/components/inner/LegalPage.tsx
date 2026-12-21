import type { ReactNode } from "react";
import { PageHero } from "@/components/inner/PageHero";
import type { BannerHero } from "@/lib/banners";

export type LegalSection = { id: string; title: string; body: ReactNode };

/**
 * Shared layout for Privacy, Terms and Cookie policy: compact navy banner,
 * a sticky contents list on desktop and readable 760px body copy.
 */
export function LegalPage({
  title,
  intro,
  updated,
  sections,
  banner = {},
}: {
  title: string;
  intro: string;
  updated: string;
  sections: LegalSection[];
  /** Page banner from the CMS: photo (else a plain navy band), heading and subheading replace the built-in ones. */
  banner?: BannerHero;
}) {
  return (
    <>
      <PageHero
        compact
        image={banner.image}
        crumbs={[{ label: "Home", href: "/" }, { label: title }]}
        title={banner.heading ?? title}
        description={`${banner.subheading ?? intro} Last updated ${updated}.`}
      />
      <section className="bg-white">
        <div className="container-x grid gap-12 py-16 md:py-24 lg:grid-cols-[280px_1fr] lg:gap-24">
          <nav aria-label="On this page" className="lg:sticky lg:top-28 lg:self-start">
            <p className="font-sans text-xs leading-4 font-semibold tracking-[1.5px] text-brand uppercase">On this page</p>
            <ol className="mt-4 flex flex-col gap-2.5 border-l border-black/10">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="-ml-px block border-l border-transparent pl-4 font-sans text-sm leading-5 text-black/65 transition-colors hover:border-brand hover:text-ink">
                    {String(i + 1).padStart(2, "0")} · {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <div className="legal-body flex max-w-[760px] flex-col gap-12">
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="scroll-mt-28">
                <h2 id={`${s.id}-h`} className="font-display text-[clamp(1.5rem,1.2rem+1vw,2rem)] leading-tight font-normal">
                  <span className="text-brand">{String(i + 1).padStart(2, "0")}</span> {s.title}
                </h2>
                <div className="mt-4 flex flex-col gap-4 font-sans text-base leading-7 font-light text-black/80 [&_a]:font-medium [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-2 [&_li]:pl-1 [&_strong]:font-semibold [&_strong]:text-ink [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-5">
                  {s.body}
                </div>
              </section>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
