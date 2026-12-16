import type { Metadata } from "next";
import { getFaqs } from "@/lib/faq";
import { PageHero } from "@/components/inner/PageHero";
import { CtaBanner } from "@/components/inner/CtaBanner";
import { Reveal } from "@/components/motion/Reveal";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers to common questions about Dubhe Richus domestic water systems, Dubhe Merak wastewater plants, installation and service.",
};

export default async function FaqPage() {
  const faqs = await getFaqs();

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
      {jsonLd && (
        <script
          type="application/ld+json"
          // Escape "<" so the JSON can't close the script tag.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      )}

      <PageHero
        compact
        image={{ src: "/images/pages/technology-banner.webp", alt: "", position: "60% 50%" }}
        crumbs={[{ label: "Home", href: "/" }, { label: "FAQ" }]}
        title="Frequently asked questions."
        description="Quick answers about our systems, installation and service. Can't find yours? Ask us directly."
      />

      {faqs.length > 0 && (
        <section aria-label="Questions" className="bg-white">
          <Reveal className="container-x py-16 md:py-24">
            <div className="max-w-[860px] border-t border-black/10">
              {faqs.map((f) => (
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
          </Reveal>
        </section>
      )}

      <CtaBanner title="Still have a question?" description="Call, WhatsApp or send an enquiry — our team replies within one business day." />
    </>
  );
}
