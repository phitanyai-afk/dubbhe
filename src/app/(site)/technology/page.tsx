import type { Metadata } from "next";
import { getPage, pageMetadata } from "@/lib/pages";
import { JsonLd } from "@/components/seo/JsonLd";
import Image from "next/image";
import { getTechnologyCards } from "@/lib/technologies";
import { PageHero } from "@/components/inner/PageHero";
import { CtaBanner } from "@/components/inner/CtaBanner";
import { sectionY } from "@/components/inner/blocks";
import { ProofStrip } from "@/components/technology/shared";
import { Button } from "@/components/ui/Button";
import { Eyebrow, SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { MediaFrame } from "@/components/motion/MediaFrame";
import { getBannerHero } from "@/lib/banners";

/** Used when the CMS page has no SEO (or the API is unreachable). */
const fallbackMeta = {
  path: "/technology",
  title: "Technology",
  description: "Two technologies, one standard: fully automatic wastewater treatment by Dubhe Merak and gravity-powered domestic water filtration by Dubhe Richus.",
};

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getPage("technology"), fallbackMeta);
}

const counts = ["One", "Two", "Three", "Four", "Five", "Six"];

/** "Two technologies." — falls back to plain wording past six. */
const countTitle = (n: number) =>
  n <= counts.length ? `${counts[n - 1]} ${n === 1 ? "technology" : "technologies"}.` : "Our technologies.";

export default async function TechnologyPage() {
  // Hero from the Page Banners module ("technology"); built-in image / heading / subheading where it has none.
  const banner = await getBannerHero("technology");
  const page = await getPage("technology");
  const techs = await getTechnologyCards();

  return (
    <>
      <JsonLd data={page?.seo?.json_ld} />
      <PageHero
        image={banner.image ?? { src: "/images/pages/technology-overview-banner.webp", alt: "", position: "70% 50%" }}
        crumbs={[{ label: "Home", href: "/" }, { label: "Technology" }]}
        title={banner.heading ?? "Engineering that removes the problem, not just the symptom."}
        description={banner.subheading ?? "Two technologies, one idea: treat water the way nature does — with gravity, stone and bacteria — and let automation do the rest."}
      />

      {techs.length > 0 && (
        <section aria-labelledby="techs-title" className="bg-white">
          <Reveal className={`container-x flex flex-col gap-12 ${sectionY}`}>
            <SectionHeading
              id="techs-title"
              eyebrow="Our technologies"
              title={[countTitle(techs.length), "One standard."]}
              description="Choose a technology to see how it works, where it fits and the systems built on it."
            />
            <ul className={techs.length > 1 ? "grid gap-8 md:grid-cols-2" : "grid max-w-[832px] gap-8"}>
              {techs.map((t) => (
                <li key={t.slug} data-reveal className="group flex flex-col bg-mist">
                  {t.image && (
                    <MediaFrame parallax={false} className="aspect-[664/400]">
                      <Image src={t.image.src} alt={t.image.alt} fill sizes={techs.length > 1 ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 832px, 100vw"} className="object-cover transition-transform duration-[1.2s] ease-out-expo group-hover:scale-105" />
                    </MediaFrame>
                  )}
                  <div className="flex flex-1 flex-col items-start gap-3 p-6 sm:p-10">
                    {t.eyebrow && <Eyebrow>{t.eyebrow}</Eyebrow>}
                    <h3 className="font-display text-[32px] leading-10 font-normal">{t.title}</h3>
                    <p className="font-sans text-base leading-7 font-light md:text-lg">{t.body}</p>
                    <Button variant="outline" href={t.href} className="mt-auto translate-y-2">
                      {t.cta}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
        </section>
      )}

      <ProofStrip />
      <CtaBanner />
    </>
  );
}
