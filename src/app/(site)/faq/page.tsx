import type { Metadata } from "next";
import { getFaqGroups } from "@/lib/faq";
import { PageHero } from "@/components/inner/PageHero";
import { CtaBanner } from "@/components/inner/CtaBanner";
import { Reveal } from "@/components/motion/Reveal";
import { JsonLd } from "@/components/seo/JsonLd";
import { staticMetadata } from "@/lib/seo";

export const metadata: Metadata = staticMetadata("/faq", {
  title: "FAQ",
  description: "Answers to common questions about Dubhe Richus domestic water systems, Dubhe Merak wastewater plants, installation and service.",
});

export default async function FaqPage() {
  const groups = await getFaqGroups();
  const faqs = groups.flatMap((g) => g.items);

  // schema.org FAQPage, so search engines can show the answers directly.
  const jsonLd = faqs.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      }
    : null;

  return (
    <>
      <JsonLd data={jsonLd} />

      <PageHero
        compact
        image={{ src: "/images/pages/technology-banner.webp", alt: "", position: "60% 50%" }}
        crumbs={[{ label: "Home", href: "/" }, { label: "FAQ" }]}
        title="Frequently asked questions."
        description="Quick answers about our systems, installation and service. Can't find yours? Ask us directly."
      />

      {groups.length > 0 && (
        <section aria-label="Questions" className="bg-white">
          <Reveal className="container-x grid gap-12 py-16 md:py-24 lg:grid-cols-[280px_1fr] lg:gap-24">
            <nav aria-label="FAQ topics" className="lg:sticky lg:top-28 lg:self-start" data-reveal>
              <p className="font-sans text-xs leading-4 font-semibold tracking-[1.5px] text-brand uppercase">Topics</p>
              <ul className="mt-4 flex flex-wrap gap-2 lg:flex-col lg:gap-2.5">
                {groups.map((g) => (
                  <li key={g.id}>
                    <a
                      href={`#${g.id}`}
                      className="font-sans text-sm leading-5 text-black/65 hover:text-ink max-lg:inline-flex max-lg:rounded-full max-lg:border max-lg:border-black/15 max-lg:px-3.5 max-lg:py-1.5"
                    >
                      {g.title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="flex max-w-[860px] flex-col gap-14">
              {groups.map((g) => (
                <section key={g.id} id={g.id} aria-labelledby={`${g.id}-h`} className="scroll-mt-28">
                  <h2 id={`${g.id}-h`} data-reveal className="font-display text-[clamp(1.5rem,1.2rem+1vw,2rem)] leading-tight font-normal">
                    {g.title}
                  </h2>
                  <div className="mt-4 border-t border-black/10">
                    {g.items.map((f) => (
                      <details key={f.id} data-reveal className="group border-b border-black/10">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-display text-lg leading-7 font-normal transition-colors hover:text-brand [&::-webkit-details-marker]:hidden">
                          {f.question}
                          <span aria-hidden className="relative size-5 shrink-0">
                            <span className="absolute top-1/2 left-0 h-px w-5 bg-current" />
                            <span className="absolute top-0 left-1/2 h-5 w-px bg-current transition-transform duration-300 group-open:scale-y-0" />
                          </span>
                        </summary>
                        {/* Plain text from the CMS: keep its line breaks. */}
                        <p className="max-w-[720px] pb-6 font-sans text-base leading-7 font-light whitespace-pre-line text-black/75">{f.answer}</p>
                      </details>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </Reveal>
        </section>
      )}

      <CtaBanner title="Still have a question?" description="Call, WhatsApp or send an enquiry — our team replies within one business day." />
    </>
  );
}
