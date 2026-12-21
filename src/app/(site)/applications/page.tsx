import type { Metadata } from "next";
import { getPage, pageMetadata } from "@/lib/pages";
import { JsonLd } from "@/components/seo/JsonLd";
import clsx from "clsx";
import { getApplicationItems } from "@/lib/applications";
import { getIndustryItems } from "@/lib/sectors";
import { PageHero } from "@/components/inner/PageHero";
import { CtaBanner } from "@/components/inner/CtaBanner";
import { Chip, Photo, Placeholder, Split } from "@/components/inner/blocks";
import { Industries } from "@/components/sections/Industries";
import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { RichText } from "@/components/ui/RichText";
import { Reveal } from "@/components/motion/Reveal";
import { getBannerHero } from "@/lib/banners";

/** Used when the CMS page has no SEO (or the API is unreachable). */
const fallbackMeta = {
  path: "/applications",
  title: "Applications",
  description:
    "Water and wastewater treatment for hospitals, hotels, small businesses and institutions — and the Dubhe systems typically installed for each.",
};

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getPage("applications"), fallbackMeta);
}

const counts = ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"];

/** "Four kinds of site, four kinds of answer." — plainer wording past eight. */
function countTitle(n: number): [string, string] {
  const w = counts[n - 1];
  if (!w) return ["Every kind of site,", "its own answer."];
  return n === 1 ? ["One kind of site,", "one clear answer."] : [`${w} kinds of site,`, `${w.toLowerCase()} kinds of answer.`];
}

export default async function ApplicationsPage() {
  // Hero from the Page Banners module ("applications"); built-in image / heading / subheading where it has none.
  const banner = await getBannerHero("applications");
  const page = await getPage("applications");
  const [applications, sectors] = await Promise.all([getApplicationItems(), getIndustryItems()]);
  const [titleA, titleB] = countTitle(applications.length);

  return (
    <>
      <JsonLd data={page?.seo?.json_ld} />
      <PageHero
        image={banner.image ?? { src: "/images/pages/applications-banner.webp", alt: "", position: "55% 50%" }}
        crumbs={[{ label: "Home", href: "/" }, { label: "Applications" }]}
        title={banner.heading ?? "Built around the problem you're solving."}
        description={banner.subheading ?? "Hospitals, hotels, businesses and campuses each ask something different of their water. Here's how we answer each one."}
      />

      {applications.length > 0 && (
        <section aria-labelledby="applications-title" className="bg-white">
          <Reveal className="container-x flex flex-col gap-8 pt-16 md:pt-24 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex max-w-[760px] flex-col gap-2">
              <Eyebrow data-reveal>Applications</Eyebrow>
              <h2 id="applications-title" data-reveal className="font-display text-[clamp(1.875rem,1.2rem+2vw,2.5rem)] leading-[1.3]">
                {titleA} <span className="text-brand">{titleB}</span>
              </h2>
            </div>
            <nav data-reveal aria-label="Jump to an application" className="flex flex-wrap gap-2">
              {applications.map((a) => (
                <Chip key={a.id} href={`#${a.id}`}>
                  {a.label}
                </Chip>
              ))}
            </nav>
          </Reveal>
        </section>
      )}

      {applications.map((a, i) => (
        <Split
          key={a.id}
          id={a.id}
          label={a.label}
          textFirst={i % 2 === 1}
          padding={clsx(
            i === 0 ? "pt-12 md:pt-24" : "pt-10 md:pt-[60px]",
            i === applications.length - 1 ? "pb-16 md:pb-24 lg:pb-[120px]" : "pb-10 md:pb-[60px]",
          )}
          media={a.image ? <Photo src={a.image.src} alt={a.image.alt} ratio="680/520" /> : <Placeholder label="Photo to come" ratio="680/520" />}
        >
          <Eyebrow data-reveal>
            {String(i + 1).padStart(2, "0")} · {a.label}
          </Eyebrow>
          <h2 data-reveal className="font-display text-[clamp(2rem,1.4rem+1.6vw,2.75rem)] leading-[1.18] font-light tracking-[-0.5px]">
            {a.title}
          </h2>
          {a.html && <RichText html={a.html} />}
          {a.systems.length > 0 && (
            <div data-reveal className="flex flex-col gap-3 pt-1">
              <p className="font-sans text-xs leading-4 font-semibold tracking-[1.5px] text-black/55 uppercase">Typical systems</p>
              <div className="flex flex-wrap gap-2">
                {a.systems.map((s) => (
                  <Chip key={s.href} href={s.href}>
                    {s.name}
                  </Chip>
                ))}
              </div>
            </div>
          )}
          {a.cta && (
            <div data-reveal className="pt-1">
              <Button variant="outline" href={a.cta.href}>
                {a.cta.label}
              </Button>
            </div>
          )}
        </Split>
      ))}

      <Industries items={sectors} title={["Every sector", "we serve."]} actionHref="/contact" className="bg-mist" />

      <CtaBanner />
    </>
  );
}
