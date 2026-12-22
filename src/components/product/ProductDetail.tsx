import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import type { Product } from "@/lib/content";
import type { ApiProductDetail } from "@/lib/product-detail";
import { PageHero } from "@/components/inner/PageHero";
import { CtaBanner } from "@/components/inner/CtaBanner";
import { CheckList, Chip, Gallery, Photo, Placeholder, Split, SplitText, sectionY } from "@/components/inner/blocks";
import { Button } from "@/components/ui/Button";
import { CaseStudyCard, type CaseStudyCardData } from "@/components/ui/CaseStudyCard";
import { Eyebrow, SectionHeading } from "@/components/ui/SectionHeading";
import { RichText } from "@/components/ui/RichText";
import { Reveal } from "@/components/motion/Reveal";
import { MediaFrame } from "@/components/motion/MediaFrame";
import { CountUp } from "@/components/motion/CountUp";
import { VideoEmbed } from "@/components/product/VideoEmbed";

/** Family brochures, used until a product has its own PDF in the CMS. */
const familyBrochures = {
  dubhe_richus: "/brochures/dubhe-richus-brochure.pdf",
  dubhe_merak: "/brochures/dubhe-merak-wastewater-brochure.pdf",
} as const;

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Shared template for every product page, built from `GET /products/{slug}`.
 * Each section only renders when the CMS has content for it.
 */
export function ProductDetail({
  p,
  siblings,
  related,
}: {
  p: ApiProductDetail;
  /** Published products of the same family (including this one), for the compare row. */
  siblings: readonly Product[];
  related: readonly CaseStudyCardData[];
}) {
  const drinking = p.family.key === "dubhe_richus";
  // "Company · technology" above the product heading, per the design; just the company when no technology is assigned.
  const eyebrow = [p.family.label, p.technology?.title?.trim()].filter(Boolean).join(" · ");
  const brochureHref = p.brochure?.url ?? familyBrochures[p.family.key];
  const heroImage = p.banner_url ?? p.image?.url;
  const overviewImage = p.image ?? (p.banner_url ? { url: p.banner_url, alt: p.name } : null);
  const ov = p.overview;
  const hasSpecsSection = !!p.technical_diagram || p.specifications.length > 0 || p.related_features.length > 0;
  const sideList = p.related_features.length > 0;

  return (
    <>
      <PageHero
        image={heroImage ? { src: heroImage, alt: "" } : { src: "/images/pages/products-banner.webp", alt: "" }}
        crumbs={[{ label: "Home", href: "/" }, { label: "Products", href: "/products" }, { label: p.name }]}
        title={p.name}
        description={p.short_description ?? ""}
      />

      {/* Benefit strip */}
      {p.features.length > 0 && (
        <section aria-label="Key features" className="bg-[#080e16] text-white">
          <Reveal as="ul" start="top 92%" className="container-x grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:py-14">
            {p.features.map((f, i) => (
              <li key={`${f.title}-${i}`} data-reveal className="flex items-start gap-4">
                <Image data-pop src="/images/icons/icon-check.svg" alt="" width={24} height={24} className="mt-0.5" />
                <div>
                  <p className="font-display text-xl leading-7">{f.title}</p>
                  {f.subtitle && <p className="font-sans text-base leading-6 font-light text-white/70">{f.subtitle}</p>}
                </div>
              </li>
            ))}
          </Reveal>
        </section>
      )}

      {/* Description */}
      <Split
        textFirst
        label="Overview"
        media={
          overviewImage ? (
            <Photo src={overviewImage.url} alt={overviewImage.alt} />
          ) : (
            <Placeholder label="Product photo to come" ratio="680/560" />
          )
        }
      >
        <SplitText display eyebrow={eyebrow} title={p.content_title ?? p.name} body={[]}>
          {p.description && <RichText html={p.description} />}
          {p.counters.length > 0 && (
            <dl data-reveal className="grid w-full grid-cols-2 gap-4 border-y border-black/10 py-5 sm:grid-cols-3">
              {p.counters.map((c, i) => (
                <div key={`${c.title}-${i}`}>
                  <dd className="font-display text-[clamp(1.75rem,1.3rem+1vw,2.25rem)] leading-10 font-light">
                    <CountUp value={c.count} />
                  </dd>
                  <dt className="font-sans text-sm leading-5 text-black/60">{c.title}</dt>
                </div>
              ))}
            </dl>
          )}
          <div data-reveal className="flex flex-wrap gap-3 pt-2">
            <Button variant="dark" href="/contact" data-enquire={p.name}>
              {drinking ? "Enquire now" : "Request a quote"}
            </Button>
            <Button variant="outline" href={brochureHref} download target="_blank">
              Download brochure
            </Button>
          </div>
        </SplitText>
      </Split>

      {/* Overview highlight: two-tone title, "helps reduce" chips, checklist and video */}
      {ov && (
        <Split
          label={ov.short_title ?? "Overview"}
          className="bg-mist"
          media={
            ov.video ? (
              // The admin's video title is printed on the frame, as in the design.
              <VideoEmbed
                embedUrl={ov.video.embed_url}
                thumbnail={ov.video.thumbnail_url}
                title={ov.video.title?.trim() || p.name}
                showLabel={!!ov.video.title?.trim()}
                ratio="680/520"
              />
            ) : overviewImage ? (
              <Photo src={overviewImage.url} alt={overviewImage.alt} ratio="680/520" />
            ) : (
              <Placeholder label="Video to come" ratio="680/520" />
            )
          }
        >
          <SplitText eyebrow={ov.short_title ?? "Overview"} title={ov.title.part_one} accent={ov.title.part_two ?? undefined} body={[]}>
            {ov.description && <RichText html={ov.description} />}
            {ov.helps_reduce.length > 0 && (
              <div data-reveal className="flex flex-col gap-3 pt-1">
                <p className="font-sans text-xs leading-4 font-semibold tracking-[1.5px] text-black/55 uppercase">Helps reduce</p>
                <div className="flex flex-wrap gap-2">
                  {ov.helps_reduce.map((c) => (
                    <Chip key={c}>{c}</Chip>
                  ))}
                </div>
              </div>
            )}
            {ov.features.length > 0 && <CheckList items={ov.features} />}
          </SplitText>
        </Split>
      )}

      {/* Technical diagram, related features and specifications */}
      {hasSpecsSection && (
        <section aria-labelledby="features-title" className="bg-white">
          <Reveal className={`container-x flex flex-col gap-12 ${sectionY}`}>
            <SectionHeading
              id="features-title"
              eyebrow={p.technical_diagram ? "Technical diagram" : "Specifications"}
              title={p.technical_diagram ? ["Features", "at a glance."] : ["Specifications", "at a glance."]}
              description="Performance depends on site conditions and the quality and quantity of water treated."
              width={760}
              action={
                <Button variant="outline" href={brochureHref} download target="_blank">
                  Download brochure
                </Button>
              }
            />

            {p.technical_diagram && (
              <div data-reveal>
                <a
                  href={p.technical_diagram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block border border-black/10 bg-white p-4 transition-colors hover:border-black/25 sm:p-8"
                >
                  {/* The API gives no dimensions; the image keeps its own aspect ratio once loaded. */}
                  <Image
                    src={p.technical_diagram.url}
                    alt={p.technical_diagram.alt}
                    width={1600}
                    height={800}
                    sizes="(min-width: 1600px) 1300px, 100vw"
                    quality={85}
                    className="h-auto w-full"
                  />
                  <span className="mt-4 inline-flex font-sans text-sm leading-5 text-black/55 group-hover:text-black">
                    Open full-size diagram ↗
                  </span>
                </a>
              </div>
            )}

            {(sideList || p.specifications.length > 0) && (
              <div className={clsx("grid gap-12", sideList && p.specifications.length > 0 && "lg:grid-cols-[1fr_1fr] lg:gap-24")}>
                {sideList && (
                  <div className="flex flex-col gap-5">
                    <h3 data-reveal className="font-display text-2xl leading-8">
                      Labelled on the diagram
                    </h3>
                    <ul data-reveal className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                      {p.related_features.map((item) => (
                        <li key={item} className="flex items-start gap-3 font-sans text-base leading-6 font-light">
                          <span aria-hidden className="mt-2.5 size-2 shrink-0 rounded-full bg-brand" />
                          <span className="pt-0.5">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {p.specifications.length > 0 && (
                  <div className="flex flex-col gap-5">
                    {sideList && (
                      <h3 data-reveal className="font-display text-2xl leading-8">
                        Specifications
                      </h3>
                    )}
                    <dl data-reveal className={clsx("grid", !sideList && "md:grid-cols-2 md:gap-x-16")}>
                      {p.specifications.map(({ label, value }, i) => (
                        <div key={`${label}-${i}`} className="grid grid-cols-[minmax(0,42%)_1fr] gap-4 border-b border-black/10 py-4">
                          <dt className="font-sans text-sm leading-6 text-black/55">{label}</dt>
                          <dd className="font-sans text-base leading-6">{value}</dd>
                        </div>
                      ))}
                    </dl>
                    <p data-reveal className="flex items-center gap-2 font-sans text-xs leading-4 tracking-[1px] text-black/45 uppercase">
                      Made in India · Patent-pending technology
                    </p>
                  </div>
                )}
              </div>
            )}
          </Reveal>
        </section>
      )}

      {/* Working advantages */}
      {p.working_advantages.length > 0 && (
        <section aria-labelledby="advantages-title" className="bg-[#080e16] text-white">
          <Reveal className={`container-x flex flex-col gap-12 ${sectionY}`}>
            <SectionHeading id="advantages-title" eyebrow="Working advantages" title={["Four numbers that", "define it."]} tone="dark" width={760} />
            <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
              {p.working_advantages.map((a, i) => (
                <li
                  key={`${a.title}-${i}`}
                  data-reveal
                  className="flex flex-col gap-3 border border-white/12 bg-white/4 p-8 transition-colors duration-500 hover:border-brand/60 hover:bg-white/6"
                >
                  <Eyebrow>{a.text ? `${pad(i + 1)} · ${a.text}` : pad(i + 1)}</Eyebrow>
                  <CountUp value={`${a.count}${a.unit ?? ""}`} className="font-display text-[64px] leading-[72px] font-thin" />
                  <span aria-hidden data-line className="h-px w-full bg-white/15" />
                  <h3 className="font-display text-xl leading-7 font-normal">{a.title}</h3>
                  {a.description && <p className="font-sans text-base leading-6 font-light text-white/70">{a.description}</p>}
                </li>
              ))}
            </ol>
          </Reveal>
        </section>
      )}

      {/* Why teams choose it */}
      {p.why_choose.length > 0 && (
        <section aria-labelledby="merits-title" className="bg-mist">
          <Reveal className={`container-x flex flex-col gap-12 ${sectionY}`}>
            <SectionHeading id="merits-title" eyebrow="Key merits" title={["Why teams choose", `${p.name}.`]} width={760} />
            <ol className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
              {p.why_choose.map((m, i) => (
                <li
                  key={`${m}-${i}`}
                  data-reveal
                  className="flex flex-col gap-4 bg-white p-5 transition-[translate,box-shadow] duration-500 ease-out-expo hover:-translate-y-1 hover:shadow-[0_16px_32px_rgba(4,34,63,0.08)] sm:gap-6 sm:p-8"
                >
                  <span className="font-display text-[32px] leading-10 font-thin text-brand sm:text-[40px] sm:leading-11">{pad(i + 1)}</span>
                  <p className="font-display text-base leading-6 sm:text-xl sm:leading-7">{m}</p>
                </li>
              ))}
            </ol>
          </Reveal>
        </section>
      )}

      {/* Maintenance & support */}
      {p.support && (
        <section aria-labelledby="support-title" className="bg-white">
          <Reveal className={`container-x flex flex-col gap-12 ${sectionY}`}>
            <div className="flex max-w-[760px] flex-col gap-4">
              <Eyebrow data-reveal>Maintenance &amp; support</Eyebrow>
              <h2 id="support-title" data-reveal className="font-display text-[clamp(1.875rem,1.2rem+2vw,2.5rem)] leading-[1.3] font-normal">
                {p.support.title}
              </h2>
              {p.support.description && <RichText html={p.support.description} />}
            </div>
            {p.support.items.length > 0 && (
              <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
                {p.support.items.map((it, i) => (
                  <li key={`${it.title}-${i}`} data-reveal className="flex flex-col gap-3 border-t border-black/10 pt-6">
                    <h3 className="font-display text-xl leading-7 font-normal">{it.title}</h3>
                    {it.description && <p className="font-sans text-base leading-6 font-light text-black/70">{it.description}</p>}
                  </li>
                ))}
              </ul>
            )}
          </Reveal>
        </section>
      )}

      {/* Gallery */}
      {p.gallery.length > 0 && (
        <section aria-labelledby="gallery-title" className="bg-white">
          <Reveal className={`container-x flex flex-col gap-10 ${sectionY}`}>
            <SectionHeading id="gallery-title" eyebrow="Gallery" title={["See it", "up close."]} width={760} />
            <Gallery items={p.gallery.map((g) => ({ src: g.url, alt: g.alt, caption: g.title ?? "" }))} />
          </Reveal>
        </section>
      )}

      {/* Videos */}
      {p.videos.length > 0 && (
        <section aria-labelledby="action-title" className="bg-[#080e16] text-white">
          <Reveal className={`container-x flex flex-col gap-12 ${sectionY}`}>
            <SectionHeading id="action-title" eyebrow="In action" title={["Watch it", "work."]} tone="dark" width={760} />
            <ul className="grid gap-10 md:grid-cols-2 md:gap-8">
              {p.videos.map((v) => (
                <li key={v.youtube_id} data-reveal className="flex flex-col gap-3">
                  <VideoEmbed
                    embedUrl={v.embed_url}
                    thumbnail={v.thumbnail_url}
                    title={v.title ?? p.name}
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

      {/* Other models in the same family */}
      {siblings.length > 1 && (
        <section aria-labelledby="compare-title" className="bg-mist">
          <Reveal className={`container-x flex flex-col gap-12 ${sectionY}`}>
            <SectionHeading
              id="compare-title"
              eyebrow={`The ${p.family.label} range`}
              title={["Compare", drinking ? "domestic water systems." : "wastewater plants."]}
              width={760}
              action={
                <Button variant="outline" href="/products">
                  All products
                </Button>
              }
            />
            <ul className="grid gap-6 md:grid-cols-3">
              {siblings.map((s) => {
                const current = s.slug === p.slug;
                return (
                  <li key={s.slug} data-reveal>
                    <Link
                      href={`/products/${s.slug}`}
                      aria-current={current ? "page" : undefined}
                      className={clsx(
                        "group flex h-full flex-col bg-white transition-shadow duration-500 hover:shadow-[0_16px_32px_rgba(4,34,63,0.1)]",
                        current && "outline-2 outline-brand",
                      )}
                    >
                      <MediaFrame parallax={false} className="aspect-[432/380] bg-[#edf1f5]">
                        {s.image.src && (
                          <Image
                            src={s.image.src}
                            alt=""
                            fill
                            sizes="(min-width: 768px) 432px, 100vw"
                            className="object-cover transition-transform duration-[1.2s] ease-out-expo group-hover:scale-105"
                          />
                        )}
                      </MediaFrame>
                      <div className="flex flex-1 flex-col gap-2 p-6">
                        <p className="font-sans text-xs leading-4 font-semibold tracking-[1.5px] text-brand uppercase">
                          {current ? "You're viewing" : p.family.label}
                        </p>
                        <h3 className="font-display text-2xl leading-8">{s.name}</h3>
                        {s.description && <p className="line-clamp-2 font-sans text-sm leading-6 font-light text-black/70">{s.description}</p>}
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </section>
      )}

      {/* Related case studies: installs that used this product; hidden when there are none. */}
      {related.length > 0 && (
        <section aria-labelledby="related-title" className="bg-white">
          <Reveal className={`container-x flex flex-col gap-12 ${sectionY}`}>
            <SectionHeading
              id="related-title"
              eyebrow="Related case studies"
              title={[`Where ${p.name}`, "has been installed."]}
              width={760}
              action={
                <Button variant="outline" href="/case-studies">
                  All case studies
                </Button>
              }
            />
            <ul className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {related.map((cs) => (
                <li key={cs.href} data-reveal>
                  <CaseStudyCard cs={cs} />
                </li>
              ))}
            </ul>
          </Reveal>
        </section>
      )}

      <CtaBanner
        title={`Is ${p.name} right for your site?`}
        description={
          drinking
            ? "Tell us the property size, daily use and water source — we'll confirm the right model and share a quote within one business day."
            : "Share your effluent volume and site constraints — our engineers will size the plant and reply within one business day."
        }
        primary={{ label: "Get a quote", href: "/contact", enquire: p.name }}
      />
    </>
  );
}
