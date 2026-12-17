import type { Metadata } from "next";
import { getPage, pageMetadata } from "@/lib/pages";
import { JsonLd } from "@/components/seo/JsonLd";
import Image from "next/image";
import clsx from "clsx";
import type { Product, ProductLine as ProductLineData } from "@/lib/content";
import { getProductLines } from "@/lib/product-lines";
import { PageHero } from "@/components/inner/PageHero";
import { CtaBanner } from "@/components/inner/CtaBanner";
import { Chip } from "@/components/inner/blocks";
import { ProductLine } from "@/components/sections/ProductLine";
import { Reveal } from "@/components/motion/Reveal";
import { MediaFrame } from "@/components/motion/MediaFrame";

/** Used when the CMS page has no SEO (or the API is unreachable). */
const fallbackMeta = {
  path: "/products",
  title: "Products",
  description:
    "Dubhe Merak wastewater plants — Bayaweaver, Tusker Gold and Narwhal Steller — and Dubhe Richus domestic water systems: Medium, Standard and Commercial.",
};

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getPage("products"), fallbackMeta);
}

type Family = {
  id: string;
  lineId: string;
  logo: { src: string; width: number; height: number; alt: string; chip?: boolean };
  title: [string, string];
  description: string;
  /** Unit for the product-count chip, e.g. "system" → "3 systems". */
  countNoun: string;
  chips: string[];
  /** Hand-cropped thumbnails by product slug, used when the CMS has no image for the product. */
  thumbs: Record<string, { src: string; position?: string }>;
  tone: "white" | "mist";
};

type Thumb = { src: string; alt: string; position?: string };

/** Up to three product photos for the family intro, in the API's product order. */
function thumbsFor(f: Family, products: Product[]): Thumb[] {
  return products
    .map((p): Thumb | null => {
      // Absolute URLs are CMS images; local paths are the full-bleed fallback photos, which have a cropped thumb.
      if (/^https?:/.test(p.image.src)) return { src: p.image.src, alt: p.name };
      const local = f.thumbs[p.slug];
      if (local) return { ...local, alt: p.name };
      return p.image.src ? { src: p.image.src, alt: p.name } : null;
    })
    .filter((t): t is Thumb => t !== null)
    .slice(0, 3);
}

const families: Family[] = [
  {
    id: "wastewater",
    lineId: "dubhe-merak",
    logo: { src: "/images/logo-dubhe-merak.png", width: 1778, height: 172, alt: "Dubhe Merak" },
    title: ["Dubhe Merak.", "Wastewater, reimagined."],
    description:
      "Fully automatic, AI-assisted sewage and effluent treatment plants — compact and built for commercial sites, from apartments to factories.",
    countNoun: "system",
    chips: ["Fully automatic", "Customised to each site"],
    thumbs: {
      bayaweaver: { src: "/images/products/thumb-bayaweaver.webp" },
      "tusker-gold": { src: "/images/products/thumb-tusker-gold.webp" },
      "narwhal-steller": { src: "/images/products/thumb-narwhal-steller.webp" },
    },
    tone: "white",
  },
  {
    id: "domestic-water",
    lineId: "dubhe-richus",
    logo: { src: "/images/logo-dubhe-richus.png", width: 291, height: 28, alt: "Dubhe Richus", chip: true },
    title: ["Dubhe Richus.", "Domestic water, by gravity."],
    description:
      "Gravity-powered domestic water systems with no added chemicals — trusted in homes, hotels and hospitals for over three decades. No electricity, minimal maintenance.",
    countNoun: "model",
    chips: ["No electricity", "No added chemicals"],
    thumbs: {
      medium: { src: "/images/products/thumb-medium.webp" },
      standard: { src: "/images/richus-standard.webp", position: "72% 50%" },
      commercial: { src: "/images/products/thumb-commercial.webp" },
    },
    tone: "mist",
  },
];

/** Family intro: logo, two-tone title, description, chips and three product photos. */
function FamilyIntro({ f, line }: { f: Family; line: ProductLineData }) {
  const count = line.products.length;
  const chips = [`${count} ${f.countNoun}${count === 1 ? "" : "s"}`, ...f.chips];
  const images = thumbsFor(f, line.products);

  return (
    <section id={f.id} aria-labelledby={`${f.id}-title`} className={clsx("scroll-mt-20", f.tone === "mist" ? "bg-mist" : "bg-white")}>
      <Reveal className="container-x grid items-center gap-12 py-16 md:py-24 lg:grid-cols-[560fr_720fr] lg:gap-20">
        <div className="flex flex-col items-start gap-5">
          {f.logo.chip ? (
            <span data-reveal className="rounded-md border border-black/8 bg-white px-3.5 py-2.5">
              <Image src={f.logo.src} alt={f.logo.alt} width={f.logo.width} height={f.logo.height} className="h-auto w-[220px] sm:w-[260px]" />
            </span>
          ) : (
            <Image data-reveal src={f.logo.src} alt={f.logo.alt} width={f.logo.width} height={f.logo.height} className="h-auto w-[260px] sm:w-[337px]" />
          )}
          <h2 id={`${f.id}-title`} data-reveal className="font-display text-[clamp(2rem,1.4rem+1.8vw,2.75rem)] leading-[1.22] font-normal">
            {f.title[0]} <span className="text-brand">{f.title[1]}</span>
          </h2>
          <p data-reveal className="font-sans text-base leading-7 font-light md:text-lg">
            {f.description}
          </p>
          <div data-reveal className="flex flex-wrap gap-2">
            {chips.map((c) => (
              <Chip key={c}>{c}</Chip>
            ))}
          </div>
        </div>
        <ul className="grid grid-cols-3 gap-3 sm:gap-4">
          {images.map((img) => (
            <li key={img.src} data-reveal>
              <MediaFrame parallax={false} className="aspect-[229/280]">
                <Image src={img.src} alt={img.alt} fill sizes="(min-width: 1024px) 230px, 33vw" className="object-cover" style={{ objectPosition: img.position ?? "50% 50%" }} />
              </MediaFrame>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}

export default async function ProductsPage() {
  const page = await getPage("products");
  const productLines = await getProductLines();

  return (
    <>
      <JsonLd data={page?.seo?.json_ld} />
      <PageHero
        image={{ src: "/images/pages/products-banner.webp", alt: "", position: "58% 50%" }}
        crumbs={[{ label: "Home", href: "/" }, { label: "Products" }]}
        title="The full line-up."
        description="Fully automatic wastewater plants and gravity-powered domestic water systems — each sized to the site it serves."
      />

      {/* Only families with published products appear. */}
      {families.map((f) => {
        const line = productLines.find((l) => l.id === f.lineId);
        if (!line) return null;
        return (
          <div key={f.id}>
            <FamilyIntro f={f} line={line} />
            <ProductLine line={line} header={false} />
          </div>
        );
      })}

      <CtaBanner
        eyebrow="Need help choosing?"
        title="Not sure which system fits your site?"
        description="Tell us the property type, daily usage and water source — we'll size the right system and share a quote within one business day."
        primary={{ label: "Get a recommendation", href: "/contact", enquire: "Help me choose a system" }}
      />
    </>
  );
}
