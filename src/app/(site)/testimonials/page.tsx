import type { Metadata } from "next";
import { getPage, pageMetadata } from "@/lib/pages";
import { JsonLd } from "@/components/seo/JsonLd";
import { getTestimonialCards } from "@/lib/testimonials";
import { CtaBanner } from "@/components/inner/CtaBanner";
import { TestimonialCard } from "@/components/ui/TestimonialCard";
import { Reveal } from "@/components/motion/Reveal";

/** Used when the CMS page has no SEO (or the API is unreachable). */
const fallbackMeta = {
  path: "/testimonials",
  title: "Testimonials",
  description:
    "Facility heads, hoteliers and business owners on what changed after switching to Dubhe water treatment — in their own words.",
};

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getPage("testimonials"), fallbackMeta);
}

/** No banner: a title block on brand blue, then every testimonial card in a grid that runs down the page. */
export default async function TestimonialsPage() {
  const page = await getPage("testimonials");
  const testimonials = await getTestimonialCards();

  return (
    <>
      <JsonLd data={page?.seo?.json_ld} />
      <section aria-labelledby="testimonials-title" className="bg-brand text-white">
        <Reveal className="container-x flex flex-col gap-12 pt-36 pb-16 md:gap-16 md:pt-44 md:pb-24">
          <div className="flex max-w-[664px] flex-col gap-4">
            <h1
              id="testimonials-title"
              data-reveal
              className="font-display text-[clamp(2.5rem,1.4rem+3vw,4rem)] leading-none font-extralight"
            >
              Genuine stories.
              <br />
              Happy customers.
            </h1>
            <p data-reveal className="font-sans text-base leading-6 font-light md:text-lg">
              Facility heads, hoteliers and business owners on what changed after switching to Dubhe — in their own
              words.
            </p>
          </div>

          {testimonials.length > 0 && (
            <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {testimonials.map((t, i) => (
                <li key={`${t.name}-${i}`} data-reveal>
                  <TestimonialCard t={t} />
                </li>
              ))}
            </ul>
          )}
        </Reveal>
      </section>

      <CtaBanner />
    </>
  );
}
