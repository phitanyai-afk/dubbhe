import type { Metadata } from "next";
import { getPage, pageMetadata } from "@/lib/pages";
import { JsonLd } from "@/components/seo/JsonLd";
import { getCaseStudyListing } from "@/lib/case-studies";
import { getTestimonialCards } from "@/lib/testimonials";
import { PageHero } from "@/components/inner/PageHero";
import { CtaBanner } from "@/components/inner/CtaBanner";
import { CaseStudyGrid } from "@/components/inner/CaseStudyGrid";
import { Testimonials } from "@/components/sections/Testimonials";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/motion/Reveal";
import { getBannerHero } from "@/lib/banners";

/** Used when the CMS page has no SEO (or the API is unreachable). */
const fallbackMeta = {
  path: "/case-studies",
  title: "Case studies",
  description:
    "Real Dubhe installs at hospitals, hotels and small businesses — each structured as problem, proposed solution, installation and measured outcome.",
};

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getPage("case-studies"), fallbackMeta);
}

export default async function CaseStudiesPage() {
  // Hero from the Page Banners module ("case-studies"); built-in image / heading / subheading where it has none.
  const banner = await getBannerHero("case-studies");
  const page = await getPage("case-studies");
  const [{ items, filters }, testimonials] = await Promise.all([getCaseStudyListing(), getTestimonialCards(3)]);

  return (
    <>
      <JsonLd data={page?.seo?.json_ld} />
      <PageHero
        compact
        image={banner.image ?? { src: "/images/pages/case-studies-banner.webp", alt: "", position: "60% 50%" }}
        crumbs={[{ label: "Home", href: "/" }, { label: "Case studies" }]}
        title={banner.heading ?? "Real installs, structured the same way every time."}
        description={banner.subheading ?? "Every case study follows the same four steps — the problem, the solution we proposed, how it was installed, and what changed."}
      />

      <section aria-label="All case studies" className="bg-white">
        <Reveal className="container-x flex flex-col gap-8 pt-16 pb-16 md:pt-20 md:pb-24 lg:pb-[120px]">
          <div data-reveal>
            <CaseStudyGrid items={items} filters={filters} />
          </div>
          <div
            data-reveal
            className="flex flex-col items-start gap-6 bg-[#f4f5f7] px-6 py-8 sm:px-10 md:flex-row md:items-center md:justify-between"
          >
            <p className="font-display text-2xl leading-8 font-light">
              More installs are being documented — institutions and industrial sites next.
            </p>
            <Button variant="outline" href="/contact" data-enquire="" className="shrink-0">
              Share your project
            </Button>
          </div>
        </Reveal>
      </section>

      <Testimonials items={testimonials} />

      <CtaBanner />
    </>
  );
}
