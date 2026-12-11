import { Button } from "@/components/ui/Button";
import { CaseStudyCard, type CaseStudyCardData } from "@/components/ui/CaseStudyCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";

/** Homepage case studies. Renders nothing when there are none to show. */
export function CaseStudies({ items }: { items: CaseStudyCardData[] }) {
  if (!items.length) return null;

  return (
    <section aria-label="Case studies" className="bg-white">
      <Reveal className="container-x flex flex-col gap-12 py-16 md:py-20">
        <SectionHeading
          title={["Real installs,", "real outcomes."]}
          description="Every case study is structured the same way — the problem, the solution we proposed, how it was installed, and what changed."
          action={
            <Button variant="outline" href="/case-studies">
              View case studies
            </Button>
          }
        />

        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {items.map((cs) => (
            <li key={cs.href} data-reveal>
              <CaseStudyCard cs={cs} />
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
