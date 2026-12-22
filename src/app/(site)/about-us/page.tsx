import type { Metadata } from "next";
import Image from "next/image";
import { getPage, pageMetadata, paragraphs, type ApiAbout } from "@/lib/pages";
import { getPublishedProducts, type ProductFamilyKey } from "@/lib/product-lines";
import type { Stat } from "@/lib/content";
import { Stats } from "@/components/sections/Stats";
import { PageHero } from "@/components/inner/PageHero";
import { CtaBanner } from "@/components/inner/CtaBanner";
import { Chip, Photo, Placeholder, Split, SplitText, sectionY } from "@/components/inner/blocks";
import { Button } from "@/components/ui/Button";
import { Eyebrow, SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { MediaFrame } from "@/components/motion/MediaFrame";
import { JsonLd } from "@/components/seo/JsonLd";
import { getBannerHero } from "@/lib/banners";

const fallbackDescription =
  "Since 1993, Dubhe has built gravity-powered domestic water systems and fully automatic wastewater plants — one company, two divisions, one standard.";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getPage("about-us"), { path: "/about-us", title: "About", description: fallbackDescription });
}

/** Built-in story copy, used until the CMS intro has content. */
const story = {
  title: "Imagine a world where every household, business and community has access to pure, clean water.",
  body: [
    "That's been our mission for over 30 years. We've been at the forefront of devising innovative solutions for safe water — developing filtration technologies now trusted by more than 34,000 customers.",
    "Dubhe Richus, our founding domestic-water line, has grown into Dubhe Merak Pvt Ltd. Today Dubhe Merak Pvt Ltd operates two divisions: Dubhe Richus (domestic water) and Dubhe Merak (wastewater).",
  ],
  image: { src: "/images/pages/about-story.webp", alt: "Dubhe water treatment system installed on site" },
};

/** CMS counter → stat. Numbers like "34,000" or "98%" count up; anything else shows as written. */
function toStat(c: NonNullable<ApiAbout["counters"]>[number]): Stat {
  const m = c.count.trim().match(/^([\d,]+)(.*)$/);
  const value = m ? Number(m[1].replace(/,/g, "")) : NaN;
  const prefix = c.prefix?.trim() || undefined;
  return Number.isFinite(value)
    ? { icon: c.icon_url, label: c.title, value, from: 0, prefix, suffix: m![2] }
    : { icon: c.icon_url, label: c.title, text: `${prefix ?? ""}${c.count}` };
}

const divisions: {
  family: ProductFamilyKey;
  eyebrow: string;
  name: string;
  body: string;
  cta: { label: string; href: string };
  image: { src: string; alt: string };
}[] = [
  {
    family: "dubhe_richus",
    eyebrow: "Domestic water",
    name: "Dubhe Richus",
    body: "Gravity-powered filtration with no added chemicals, for homes, apartments, hotels and hospitals. No electricity and minimal maintenance.",
    cta: { label: "Explore domestic water", href: "/products#domestic-water" },
    image: { src: "/images/richus-medium.webp", alt: "Dubhe Richus Medium twin-cylinder filter in a black frame" },
  },
  {
    family: "dubhe_merak",
    eyebrow: "Wastewater & effluent",
    name: "Dubhe Merak",
    body: "Fully automatic, AI-assisted treatment plants using membrane bioreactor (MBR) and aerobic bacterial technology — compact and built for commercial and institutional sites.",
    cta: { label: "Explore wastewater", href: "/products#wastewater" },
    image: { src: "/images/bayaweaver.webp", alt: "Bayaweaver treatment unit in a sunlit apartment interior" },
  },
];

/** Built-in leadership entries, used until leaders are added in the CMS. */
const builtInLeaders: { name: string; title: string; body: string; image?: { src: string; alt: string } }[] = [
  {
    name: "Mr Jacob Richard",
    title: "Managing Director, Dubhe Merak Pvt Ltd",
    body: "Leads the company's growth from Dubhe Richus into a two-division water treatment business. Full profile coming soon.",
  },
  {
    name: "Ms Anu Sivaram",
    title: "Chief Project Officer & Director",
    body: "Oversees project delivery, from site survey to commissioning, across both divisions. Full profile coming soon.",
  },
];

export default async function AboutPage() {
  // Hero from the Page Banners module ("about-us"); built-in image / heading / subheading where it has none.
  const banner = await getBannerHero("about-us");
  const [page, products] = await Promise.all([getPage("about-us"), getPublishedProducts()]);
  const about = page?.about;

  // Each section uses its CMS content when there is any, and the built-in copy otherwise.
  const intro = about?.intro;
  const hasIntro = !!(intro?.title?.trim() || intro?.description?.trim() || intro?.image);
  const storyTitle = (hasIntro && intro?.title?.trim()) || story.title;
  const storyBody = hasIntro && paragraphs(intro?.description).length ? paragraphs(intro?.description) : story.body;
  const storyImage = intro?.image ? { src: intro.image.url, alt: intro.image.alt } : story.image;

  const counters = about?.counters?.length ? about.counters.map(toStat) : undefined;
  const leaders = about?.leaders?.length
    ? about.leaders.map((l) => ({
        name: l.name,
        title: l.designation,
        body: l.description?.trim() ?? "",
        image: l.image ? { src: l.image.url, alt: l.image.alt || l.name } : undefined,
      }))
    : builtInLeaders;
  const teamImage = about?.team_image;

  return (
    <>
      <JsonLd data={page?.seo?.json_ld} />
      <PageHero
        image={banner.image ?? { src: "/images/pages/about-hero.webp", alt: "" }}
        crumbs={[{ label: "Home", href: "/" }, { label: "About" }]}
        title={banner.heading ?? "Three decades of making water simple."}
        description={banner.subheading ?? "From a single domestic-water line in 1993 to a two-division water treatment company — built on technology that removes the problem, not just the symptom."}
      />

      <Split
        textFirst
        label="Our story"
        media={<Photo src={storyImage.src} alt={storyImage.alt} ratio="680/600" />}
      >
        <SplitText display eyebrow="Since 1993" title={storyTitle} body={storyBody} />
      </Split>

      <Stats items={counters} />

      <section aria-labelledby="divisions-title" className="bg-mist">
        <Reveal className={`container-x flex flex-col gap-12 ${sectionY}`}>
          <SectionHeading
            id="divisions-title"
            eyebrow="How we work"
            title={["Two divisions,", "one standard."]}
            description="Every system we build — whether it filters domestic water or treats effluent — is held to the same promise: simple to run, low on consumables and built to last."
            width={760}
          />
          <ul className="grid gap-8 md:grid-cols-2">
            {divisions.map((d) => {
              const body = paragraphs(about?.families?.[d.family]);
              const lineUp = products.filter((p) => p.family.key === d.family);
              return (
                <li key={d.name} data-reveal className="group flex flex-col bg-white">
                  <MediaFrame parallax={false} className="aspect-[664/380]">
                    <Image
                      src={d.image.src}
                      alt={d.image.alt}
                      fill
                      sizes="(min-width: 768px) 50vw, 100vw"
                      className="object-cover transition-transform duration-[1.2s] ease-out-expo group-hover:scale-105"
                    />
                  </MediaFrame>
                  <div className="flex flex-1 flex-col items-start gap-4 p-6 sm:p-10">
                    <Eyebrow>{d.eyebrow}</Eyebrow>
                    <h3 className="font-display text-[32px] leading-10 font-normal">{d.name}</h3>
                    {(body.length ? body : [d.body]).map((t) => (
                      <p key={t.slice(0, 24)} className="font-sans text-base leading-6 font-light md:text-lg">
                        {t}
                      </p>
                    ))}
                    {lineUp.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {lineUp.map((p) => (
                          <Chip key={p.slug} href={`/products/${p.slug}`}>
                            {p.name}
                          </Chip>
                        ))}
                      </div>
                    )}
                    <Button variant="outline" href={d.cta.href} className="mt-auto translate-y-2">
                      {d.cta.label}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </section>

      <section aria-labelledby="leadership-title" className="bg-[#080e16] text-white">
        <Reveal className={`container-x flex flex-col gap-12 ${sectionY}`}>
          <SectionHeading
            id="leadership-title"
            eyebrow="Leadership"
            title={["Guided by people who've", "built this for decades."]}
            description="The team that grew Dubhe Richus into Dubhe Merak Pvt Ltd."
            tone="dark"
            width={960}
          />
          <ul className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {leaders.map((l) => (
              <li key={l.name} data-reveal className="flex flex-col gap-2">
                {l.image ? (
                  <MediaFrame parallax={false} className="mb-4 aspect-[432/460] bg-white/5">
                    <Image src={l.image.src} alt={l.image.alt} fill sizes="(min-width: 1024px) 432px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                  </MediaFrame>
                ) : (
                  <Placeholder dark label="Portrait coming soon" ratio="432/460" className="mb-4" />
                )}
                <h3 className="font-display text-2xl leading-8 font-normal">{l.name}</h3>
                <p className="font-sans text-sm leading-5 tracking-[1px] text-brand">{l.title}</p>
                {l.body && <p className="font-sans text-base leading-6 font-light whitespace-pre-line text-white/70">{l.body}</p>}
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      <section aria-labelledby="team-title" className="bg-white">
        <Reveal className="container-x pt-16 pb-10 md:pt-24 md:pb-12 lg:pt-[120px]">
          <SectionHeading id="team-title" eyebrow="Our team" title={["The people behind", "every install."]} description="Engineers, technicians and service staff across Keralam." width={760} />
        </Reveal>
        {/* Full-bleed team photograph from the CMS; a placeholder until one is uploaded. */}
        {teamImage ? (
          <MediaFrame className="aspect-[4/3] w-full bg-mist sm:aspect-[16/7] lg:aspect-[1600/640]">
            <Image src={teamImage.url} alt={teamImage.alt} fill sizes="100vw" className="object-cover" />
          </MediaFrame>
        ) : (
          <Placeholder label="Team photograph coming soon" className="aspect-[4/3] w-full border-x-0 sm:aspect-[16/7] lg:aspect-[1600/640]" />
        )}
      </section>

      <CtaBanner />
    </>
  );
}
