import { Button } from "@/components/ui/Button";
import { Eyebrow, SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { CountUp } from "@/components/motion/CountUp";
import { sectionY } from "@/components/inner/blocks";

export type CycleStep = { step: string; value: string; title: string; body: string };

/** Dark four-card "how it works" band. */
export function CycleBand({
  id,
  eyebrow = "How it works",
  title,
  description,
  steps,
}: {
  id: string;
  eyebrow?: string;
  title: [string, string];
  description?: string;
  steps: CycleStep[];
}) {
  return (
    <section aria-labelledby={id} className="bg-[#080e16] text-white">
      <Reveal className={`container-x flex flex-col gap-12 ${sectionY}`}>
        <SectionHeading id={id} eyebrow={eyebrow} title={title} description={description} tone="dark" width={760} />
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {steps.map((c, i) => (
            <li key={`${c.step}-${i}`} data-reveal className="flex flex-col gap-3 border border-white/12 bg-white/4 p-8 transition-colors duration-500 hover:border-brand/60 hover:bg-white/6">
              <Eyebrow>{c.step}</Eyebrow>
              <CountUp value={c.value} className="font-display text-[64px] leading-[72px] font-thin" />
              <span aria-hidden data-line className="h-px w-full bg-white/15" />
              <h3 className="font-display text-xl leading-7 font-normal">{c.title}</h3>
              <p className="font-sans text-base leading-6 font-light text-white/70">{c.body}</p>
            </li>
          ))}
        </ol>
      </Reveal>
    </section>
  );
}

/** "See the technology at work" strip linking to products and case studies. */
export function ProofStrip() {
  return (
    <section aria-label="See it in practice" className="bg-white">
      <Reveal className="container-x flex flex-col gap-8 pt-16 md:pt-24 lg:flex-row lg:items-center lg:justify-between lg:pt-24">
        <div className="flex max-w-[760px] flex-col gap-2">
          <h2 data-reveal className="font-display text-[clamp(1.875rem,1.2rem+2vw,2.5rem)] leading-[1.3] font-normal">
            See the technology <span className="text-brand">at work in real installs.</span>
          </h2>
          <p data-reveal className="font-sans text-base leading-6 font-light md:text-lg">
            Every case study shows the problem, the system we proposed, the install and the measured outcome.
          </p>
        </div>
        <div data-reveal className="flex flex-wrap gap-3">
          <Button variant="outline" href="/products">
            View products
          </Button>
          <Button variant="dark" href="/case-studies">
            View case studies
          </Button>
        </div>
      </Reveal>
    </section>
  );
}

/** Steps for the Dubhe Richus gravity system, shared with the product pages. */
export const domesticCycle: CycleStep[] = [
  { step: "01 · Working", value: "0 W", title: "Powered by gravity", body: "No electricity needed" },
  { step: "02 · Duty", value: "5–7", title: "Manual backwash", body: "Every 5–7 days" },
  { step: "03 · Treatment", value: "0%", title: "No added chemicals", body: "Up to 99% effective, depending on groundwater conditions" },
  { step: "04 · Experience", value: "30+", title: "Years in the field", body: "Installed in homes and institutions since 1993" },
];
