import Image from "next/image";
import { pickImage, sectorTitle, type ApiCaseStudyDetail, type ApiCaseStudyStep } from "@/lib/case-studies";
import type { ApiProduct } from "@/lib/product-lines";
import { PageHero } from "@/components/inner/PageHero";
import { CtaBanner } from "@/components/inner/CtaBanner";
import { Gallery, KeyPoint, Photo, Split, SplitText, sectionY } from "@/components/inner/blocks";
import { VideoEmbed } from "@/components/product/VideoEmbed";
import { Button } from "@/components/ui/Button";
import { Eyebrow, SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { CountUp } from "@/components/motion/CountUp";
import { MediaFrame } from "@/components/motion/MediaFrame";

const STEPS = [
  { key: "problem", label: "Problem" },
  { key: "solution", label: "Proposed solution" },
  { key: "installation", label: "Installation" },
] as const;

/** Plain-text CMS field → paragraphs (blank lines or single newlines split them). */
const paragraphs = (text: string | null | undefined) =>
  (text ?? "")
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

const hasStep = (s: ApiCaseStudyStep | undefined): s is NonNullable<ApiCaseStudyStep> =>
  !!s && !!(s.title || s.description || s.note);

/**
 * Case study page built from `GET /case-studies/{slug}`: summary facts, the
 * problem / solution / installation steps, measured outcome, gallery, videos
 * and the products installed. Sections with no data are left out.
 */
export function CaseStudyDetail({ cs, products }: { cs: ApiCaseStudyDetail; products: readonly ApiProduct[] }) {
  const systems = cs.systems_installed ?? [];
  const facts = [
    // "Sector · Location" in one row, as in the design ("Hotel · Kochi, Keralam").
    ["Client", [cs.location?.trim(), sectorTitle(cs.sector) ].filter(Boolean).join(" · ")],
    ["Systems installed", systems.map((s) => s.name).join(" + ")],
    ["Install time", cs.install_time],
    ["Disruption", cs.disruption],
  ].filter((f): f is [string, string] => !!f[1]?.trim());

  const steps = STEPS.flatMap(({ key, label }) => (hasStep(cs[key]) ? [{ key, label, step: cs[key] }] : []));
  const results = cs.outcome?.results.filter((r) => r.title) ?? [];
  const outcomeText = paragraphs(cs.outcome?.description);
  const hasOutcome = results.length > 0 || outcomeText.length > 0;
  const gallery = cs.gallery ?? [];
  const videos = cs.videos ?? [];
  const productBySlug = new Map(products.map((p) => [p.slug, p]));
  const banner = pickImage(cs, cs.banner_image, cs.image);
  const fallbackImage = cs.image;
  const n = (i: number) => String(i + 1).padStart(2, "0");

  return (
    <>
      <PageHero
        image={banner ? { src: banner.src, alt: "", position: "50% 40%" } : undefined}
        crumbs={[{ label: "Home", href: "/" }, { label: "Case studies", href: "/case-studies" }, { label: cs.title }]}
        title={cs.title}
        description={cs.excerpt ?? undefined}
      />

      {facts.length > 0 && (
        <section aria-label="Project summary" className="bg-white">
          <Reveal as="dl" start="top 92%" className="container-x">
            <div className="grid grid-cols-2 gap-y-8 border-y border-black/10 py-10 lg:grid-cols-4 lg:py-14">
              {facts.map(([label, value], i) => (
                <div
                  key={label}
                  data-reveal
                  className={i % 2 ? "border-l border-black/10 pl-6 lg:pl-8" : i ? "lg:border-l lg:border-black/10 lg:pl-8" : ""}
                >
                  <dt className="font-sans text-xs leading-4 font-semibold tracking-[1.5px] text-brand uppercase">{label}</dt>
                  <dd className="mt-2 pr-4 font-display text-lg leading-7 sm:text-[22px] sm:leading-[30px]">{value}</dd>
                </div>
              ))}
            </div>
          </Reveal>
        </section>
      )}

      {steps.map(({ key, label, step }, i) => {
        const image = step.image ?? fallbackImage;
        const media = step.video ? (
          <VideoEmbed
            embedUrl={step.video.embed_url}
            thumbnail={step.image?.url ?? step.video.thumbnail_url}
            title={step.title ?? label}
            ratio="680/520"
          />
        ) : image ? (
          <Photo src={image.url} alt={image.alt} ratio="680/520" />
        ) : null;

        return (
          <Split key={key} textFirst={i % 2 === 0} label={label} className={i % 2 ? "bg-mist" : undefined} media={media}>
            <SplitText display eyebrow={`${n(i)} · ${label}`} title={step.title ?? label} body={paragraphs(step.description)}>
              {step.note && <KeyPoint>{step.note}</KeyPoint>}
            </SplitText>
          </Split>
        );
      })}

      {hasOutcome && (
        <section aria-labelledby="outcome-title" className="bg-[#080e16] text-white">
          <Reveal className={`container-x flex flex-col gap-12 ${sectionY}`}>
            <SectionHeading
              id="outcome-title"
              eyebrow={`${n(steps.length)} · Outcome`}
              title={["Measured", "results."]}
              description={outcomeText.join(" ") || undefined}
              tone="dark"
              width={760}
            />
            {results.length > 0 && (
              <dl className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4 lg:gap-8">
                {results.map((r, i) => (
                  <div key={`${r.title}-${i}`} data-reveal className="relative flex flex-col-reverse gap-3 pt-6">
                    <span aria-hidden data-line className="absolute inset-x-0 top-0 h-px bg-white/20" />
                    <dt className="font-sans text-base leading-6 font-light text-white/70">{r.description}</dt>
                    <dd className="font-display text-[44px] leading-[52px] font-thin sm:text-[64px] sm:leading-[72px]">
                      <CountUp value={r.title} />
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </Reveal>
        </section>
      )}

      {gallery.length > 0 && (
        <section aria-labelledby="gallery-title" className="bg-white">
          <Reveal className={`container-x flex flex-col gap-10 ${sectionY}`}>
            <SectionHeading id="gallery-title" eyebrow="Gallery" title={["The install,", "in photos."]} width={760} />
            <Gallery items={gallery.map((g) => ({ caption: g.title ?? "", src: g.url, alt: g.alt }))} />
          </Reveal>
        </section>
      )}

      {videos.length > 0 && (
        <section aria-labelledby="walkthrough-title" className="bg-[#080e16] text-white">
          <Reveal className={`container-x flex flex-col gap-12 ${sectionY}`}>
            <SectionHeading
              id="walkthrough-title"
              eyebrow="Full walkthrough"
              title={["Watch the", "install."]}
              tone="dark"
              width={760}
            />
            <ul className="grid gap-10 md:grid-cols-2 md:gap-8">
              {videos.map((v, i) => (
                <li key={`${v.youtube_id}-${i}`} data-reveal className="flex flex-col gap-3">
                  <VideoEmbed
                    embedUrl={v.embed_url}
                    thumbnail={v.thumbnail_url}
                    title={v.title ?? cs.title}
                    ratio="664/374"
                    sizes="(min-width: 768px) 50vw, 100vw"
                  />
                  {v.title && <h3 className="mt-2 font-display text-2xl leading-8 font-normal text-white">{v.title}</h3>}
                  {v.description && <p className="font-sans text-base leading-6 font-light text-white/70">{v.description}</p>}
                </li>
              ))}
            </ul>
          </Reveal>
        </section>
      )}

      {systems.length > 0 && (
        <section aria-labelledby="installed-title" className="bg-mist">
          <Reveal className={`container-x flex flex-col gap-12 ${sectionY}`}>
            <SectionHeading
              id="installed-title"
              eyebrow="Products installed"
              title={["The systems", "behind the result."]}
              width={760}
              action={
                <Button variant="outline" href="/case-studies">
                  All case studies
                </Button>
              }
            />
            <ul className="grid gap-8 lg:grid-cols-2">
              {systems.map((s) => {
                // The case study only carries name and family; image and copy come from the product itself.
                const p = productBySlug.get(s.slug);
                const img = p?.image ?? (p?.banner_url ? { url: p.banner_url, alt: p.name } : null);
                return (
                  <li key={s.id} data-reveal className="group flex flex-col bg-white sm:flex-row lg:flex-col xl:flex-row">
                    {img && (
                      <MediaFrame
                        parallax={false}
                        className="aspect-[4/3] shrink-0 sm:aspect-square sm:w-[42%] lg:aspect-[16/10] lg:w-full xl:aspect-square xl:w-[42%]"
                      >
                        <Image
                          src={img.url}
                          alt={img.alt}
                          fill
                          sizes="(min-width: 1280px) 280px, (min-width: 1024px) 50vw, (min-width: 640px) 280px, 100vw"
                          className="object-cover transition-transform duration-[1.2s] ease-out-expo group-hover:scale-105"
                        />
                      </MediaFrame>
                    )}
                    <div className="flex flex-col items-start justify-center gap-3 p-6 sm:p-8">
                      <Eyebrow>{s.family.label}</Eyebrow>
                      <h3 className="font-display text-[32px] leading-10">{s.name}</h3>
                      {p?.short_description && (
                        <p className="font-sans text-base leading-6 font-light text-black/75">{p.short_description}</p>
                      )}
                      {p && (
                        <Button variant="outline" href={`/products/${s.slug}`} className="mt-1">
                          View product
                        </Button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </section>
      )}

      <CtaBanner />
    </>
  );
}
