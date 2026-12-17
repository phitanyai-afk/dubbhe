import type { Metadata } from "next";
import { PageHero } from "@/components/inner/PageHero";
import { CtaBanner } from "@/components/inner/CtaBanner";
import { CheckList, Split, SplitText, VideoPlaceholder, sectionY } from "@/components/inner/blocks";
import { CycleBand, domesticCycle } from "@/components/technology/shared";
import { ProductCards, domesticCards } from "@/components/product/ProductCards";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { staticMetadata } from "@/lib/seo";

export const metadata: Metadata = staticMetadata("/technology/domestic-water-treatment", {
  title: "Domestic water treatment technology",
  description: "How Dubhe Richus systems filter domestic water through natural stone media — powered by gravity, with no added chemicals.",
});

export default function DomesticWaterTechPage() {
  return (
    <>
      <PageHero
        image={{ src: "/images/pages/technology-banner.webp", alt: "", position: "60% 50%" }}
        crumbs={[{ label: "Home", href: "/" }, { label: "Technology", href: "/technology" }, { label: "Domestic water treatment" }]}
        title="Domestic water treatment, powered by gravity."
        description="How Dubhe Richus systems filter domestic water through natural stone media — no electricity, no added chemicals, minimal upkeep."
      />

      <Split id="how" label="Domestic water technology" media={<VideoPlaceholder src="/images/pages/technology-water-video.webp" label="Gravity filtration explainer" />}>
        <SplitText
          eyebrow="Domestic water · Dubhe Richus"
          title="Powered by gravity."
          accent="No electricity needed."
          body="Our vertical machines use a patent-pending, non-chemical spiral spray design to improve pressure, quality and quantity — reducing iron, colour, odour, turbidity and unpleasant taste using natural stones and a high-speed backwash system."
        >
          <CheckList
            items={[
              "Electricity-free — powered entirely by gravity",
              "No added chemicals — up to 99% effective, depending on groundwater conditions",
              "Filter media designed for a long service life",
              "Manual backwash every 5–7 days",
            ]}
          />
        </SplitText>
      </Split>

      <CycleBand id="cycle-title" title={["The working", "cycle."]} description="Four numbers that define how a Dubhe Richus system runs — day to day, and decade to decade." steps={domesticCycle} />

      <section aria-labelledby="systems-title" className="bg-white">
        <Reveal className={`container-x flex flex-col gap-12 ${sectionY}`}>
          <SectionHeading id="systems-title" eyebrow="Systems using this technology" title={["Medium, Standard", "& Commercial."]} description="Gravity-powered filtration systems sized to the property — no electricity, minimal maintenance." width={760} />
          <ProductCards cards={domesticCards} />
        </Reveal>
      </section>

      <CtaBanner />
    </>
  );
}
