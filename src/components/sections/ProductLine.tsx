"use client";

import { useRef, type CSSProperties } from "react";
import Image from "next/image";
import clsx from "clsx";
import type { Product, ProductLine as ProductLineData } from "@/lib/content";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { Button } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";

function ProductBlock({ product, index, total }: { product: Product; index: number; total: number }) {
  const right = product.align === "right";

  return (
    <article
      data-product
      aria-labelledby={`${product.slug}-title`}
      className="relative overflow-hidden bg-black text-white lg:sticky lg:top-0 lg:h-svh lg:max-h-[1080px] lg:min-h-[640px]"
    >
      <div data-product-media className="relative aspect-[4/3] will-change-transform sm:aspect-[16/10] lg:absolute lg:inset-0 lg:aspect-auto">
        {product.image.src && (
          <Image
            src={product.image.src}
            alt={product.image.alt}
            fill
            sizes="100vw"
            className="object-cover object-[var(--pos-m)] sm:object-[var(--pos)]"
            style={
              {
                "--pos": product.image.position ?? "50% 50%",
                "--pos-m": product.image.mobilePosition ?? product.image.position ?? "50% 50%",
              } as CSSProperties
            }
          />
        )}
        {product.overlay && (
          <div
            data-product-overlay
            className="absolute top-[30%] left-[22%] w-[70%] lg:top-[30.5%] lg:left-[44%] lg:w-[48.5%]"
          >
            <Image
              src={product.overlay.src}
              alt={product.overlay.alt}
              width={1067}
              height={563}
              sizes="(min-width: 768px) 50vw, 80vw"
              className="h-auto w-full"
            />
          </div>
        )}
        <div className="absolute inset-0 hidden lg:block" style={{ backgroundImage: product.gradient }} />
        {/* Below lg the photo sits above the copy, so it just fades into the black panel. */}
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black to-transparent lg:hidden" />
      </div>

      <div data-product-dim className="pointer-events-none absolute inset-0 bg-black opacity-0" />

      <p className="absolute top-5 right-5 font-sans text-sm leading-5 tracking-[1.5px] text-white/70 sm:right-8 lg:top-[120px] xl:right-[118px]">
        {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
      </p>

      <div
        className={clsx(
          "container-x relative flex flex-col pt-6 pb-14 sm:pt-8 lg:h-full lg:justify-end lg:pt-0 lg:pb-[120px]",
          right && "lg:items-end lg:text-right",
        )}
      >
        <div data-product-content className={clsx("flex max-w-[560px] flex-col items-start gap-6", right && "lg:items-end")}>
          <div className="flex flex-col gap-3">
            {/* CMS logos come in any size: fit them to a fixed-height slot, aligned with the copy.
                Chip logos (Dubhe Richus) sit on a white plate, as in the design. */}
            {product.logo && (
              <span className={clsx(product.logo.chip && "w-fit rounded-md bg-white/92 px-3.5 py-2.5", right && product.logo.chip && "lg:self-end")}>
                <span
                  className={clsx(
                    "relative block",
                    product.logo.chip ? "h-7 w-[220px] sm:w-[291px]" : "h-11 w-[min(342px,80vw)] sm:h-[52px]",
                  )}
                >
                  <Image
                    src={product.logo.src}
                    alt={product.logo.alt}
                    fill
                    sizes={product.logo.chip ? "291px" : "342px"}
                    // SVG logos load as-is: the optimizer rejects SVG, and as an <img> it can't run scripts.
                    unoptimized={/\.svg($|\?)/i.test(product.logo.src)}
                    className={clsx("object-contain object-left", right && "lg:object-right")}
                  />
                </span>
              </span>
            )}
            <h3
              id={`${product.slug}-title`}
              className={clsx(
                "font-display text-[clamp(2.25rem,1.6rem+1.6vw,3rem)] leading-[1.08] font-normal",
                product.logo && !product.logo.chip && "sr-only",
              )}
            >
              {product.name}
            </h3>
          </div>
          {product.description && (
            <p className="font-display text-xl leading-8 font-light sm:text-2xl">{product.description}</p>
          )}
          {/* Key features from the admin, as one "A · B · C" line (per the design); hidden when none are assigned. */}
          {product.features.length > 0 && (
            <p className="font-sans text-sm leading-6 font-light tracking-[0.5px] text-white/75 sm:text-base">
              {product.features.join("  ·  ")}
            </p>
          )}
          <Button href={product.href ?? "/products"}>Explore {product.name}</Button>
        </div>
      </div>
    </article>
  );
}

/** `header={false}` drops the section heading, for pages that introduce the family themselves. */
export function ProductLine({ line, header = true }: { line: ProductLineData; header?: boolean }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        const blocks = gsap.utils.toArray<HTMLElement>("[data-product]");

        blocks.forEach((block, i) => {
          // Content and media settle in as each block arrives.
          gsap.from(block.querySelectorAll("[data-product-content] > *"), {
            y: 48,
            autoAlpha: 0,
            stagger: 0.08,
            duration: 1.2,
            scrollTrigger: { trigger: block, start: "top 55%", once: true },
          });
          gsap.fromTo(
            block.querySelector("[data-product-media]"),
            { scale: 1.12 },
            { scale: 1, ease: "none", scrollTrigger: { trigger: block, start: "top bottom", end: "top top", scrub: true } },
          );
          const overlay = block.querySelector("[data-product-overlay]");
          if (overlay) {
            gsap.from(overlay, {
              yPercent: 18,
              ease: "none",
              scrollTrigger: { trigger: block, start: "top bottom", end: "top top", scrub: true },
            });
          }

          // Stacked-card effect: on desktop, the pinned block recedes as the next one slides over it.
          const next = blocks[i + 1];
          if (!next || !window.matchMedia("(min-width: 1024px)").matches) return;
          gsap
            .timeline({
              scrollTrigger: { trigger: next, start: "top bottom", end: "top top", scrub: true },
            })
            .to(block.querySelector("[data-product-dim]"), { opacity: 0.55, ease: "none" }, 0)
            .to(block.querySelector("[data-product-content]"), { y: -60, autoAlpha: 0.3, ease: "none" }, 0);
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id={header ? line.id : undefined} aria-label={line.title[0]} className="bg-white">
      {header && (
        <Reveal className="container-x pt-16 pb-10 md:pt-20 md:pb-12">
          <SectionHeading eyebrow={line.eyebrow} title={line.title} description={line.description} />
        </Reveal>
      )}
      <div className="relative">
        {line.products.map((p, i) => (
          <ProductBlock key={p.slug} product={p} index={i} total={line.products.length} />
        ))}
      </div>
    </section>
  );
}
