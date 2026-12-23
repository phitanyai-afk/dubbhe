import { toImage, type ApiTechnologyDetail } from "@/lib/technologies";
import { PageHero } from "@/components/inner/PageHero";
import { CtaBanner } from "@/components/inner/CtaBanner";
import { CheckList, Placeholder, Split, SplitText, sectionY } from "@/components/inner/blocks";
import { VideoEmbed } from "@/components/product/VideoEmbed";
import { CycleBand } from "@/components/technology/shared";
import { ProductCards, type ProductCardData } from "@/components/product/ProductCards";
import { RichText } from "@/components/ui/RichText";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";

type LocalArt = {
  /** Used until the CMS has a banner. */
  hero: { src: string; alt: string; position?: string };
};

/** Imagery the API has no fields for, by slug. */
const local: Record<string, LocalArt> = {
  "wastewater-treatment": {
    hero: { src: "/images/pages/technology-wastewater-hero.webp", alt: "", position: "60% 50%" },
  },
  "domestic-water-treatment": {
    hero: { src: "/images/pages/technology-banner.webp", alt: "", position: "60% 50%" },
  },
};

const text = (s: string | null | undefined) => s?.trim() || undefined;

/** Two-part CMS title as SectionHeading's [line one, line two]; undefined when both are empty. */
function twoLine(a: string | null | undefined, b: string | null | undefined): [string, string] | undefined {
  const one = text(a);
  const two = text(b);
  if (!one && !two) return undefined;
  return [one ?? "", two ?? ""];
}

/**
 * Technology page built from `GET /technologies/{slug}`: intro with checklist
 * (section one), the "how it works" stats band (section two) and the systems
 * heading (section three) over the products built on it. Sections with no data are left out.
 */
export function TechnologyDetail({ tech, products }: { tech: ApiTechnologyDetail; products: ProductCardData[] }) {
  const art = local[tech.slug];
  // CMS banner first, then the hand-picked photo, then the CMS card image.
  const banner = toImage(tech.banner, "");
  const heroImage = banner
    ? { src: banner.src, alt: "" }
    : (art?.hero ?? (tech.image ? { src: tech.image.url, alt: "" } : undefined));
  const one = tech.section_one;
  const two = tech.section_two;
  const three = tech.section_three;

  // "Dubhe Merak · Wastewater & effluent", as on the overview cards; no family until the CMS has one.
  const introEyebrow = [text(tech.family?.label), text(one?.tagline) ?? tech.title].filter(Boolean).join(" · ");
  const introTitle = text(one?.title_part_one) ?? text(one?.title_part_two);
  const introAccent = text(one?.title_part_one) ? text(one?.title_part_two) : undefined;
  const checks = (one?.text_boxes ?? []).map((t) => t.trim()).filter(Boolean);
  const description = text(one?.description);
  const video = one?.video?.embed_url && one.video.thumbnail_url ? one.video : undefined;
  const videoTitle = text(video?.title);

  const stats = (two?.stats ?? []).filter((s) => text(s.stats) || text(s.title));
  const bandTitle = twoLine(two?.title_part_one, two?.title_part_two);

  const systemsTitle = twoLine(three?.title_part_one, three?.title_part_two) ?? ["Systems using", "this technology."];

  return (
    <>
      <PageHero
        image={heroImage}
        crumbs={[{ label: "Home", href: "/" }, { label: "Technology", href: "/technology" }, { label: tech.title }]}
        title={text(tech.tagline) ?? tech.title}
        description={text(tech.short_description)}
      />

      {introTitle && (
        <Split
          id="how"
          label={tech.title}
          media={
            video ? (
              // The admin's video title is printed on the frame, as in the design.
              <VideoEmbed embedUrl={video.embed_url} thumbnail={video.thumbnail_url} title={videoTitle ?? tech.title} showLabel={!!videoTitle} ratio="680/560" />
            ) : (
              <Placeholder label="Video to come" ratio="680/560" />
            )
          }
        >
          <SplitText eyebrow={introEyebrow} title={introTitle} accent={introAccent} body={[]}>
            {description && <RichText html={description} />}
            {checks.length > 0 && <CheckList items={checks} />}
          </SplitText>
        </Split>
      )}

      {stats.length > 0 && (
        <CycleBand
          id="process-title"
          eyebrow={text(two?.title_tag)}
          title={bandTitle ?? ["How it", "works."]}
          description={text(two?.short_description)}
          steps={stats.map((s, i) => ({
            step: [String(i + 1).padStart(2, "0"), text(s.sub_title)].filter(Boolean).join(" · "),
            value: text(s.stats) ?? "",
            title: text(s.title) ?? "",
            body: text(s.sub_description) ?? "",
          }))}
        />
      )}

      {/* Products built on this technology (from the CMS); hidden when there are none. */}
      {products.length > 0 && (
        <section aria-labelledby="systems-title" className="bg-white">
          <Reveal className={`container-x flex flex-col gap-12 ${sectionY}`}>
            <SectionHeading
              id="systems-title"
              eyebrow={text(three?.tagline)}
              title={systemsTitle}
              description={text(three?.short_description)}
              width={960}
            />
            <ProductCards cards={products} />
          </Reveal>
        </section>
      )}

      <CtaBanner />
    </>
  );
}
