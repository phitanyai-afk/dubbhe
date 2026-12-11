import { getImageProps } from "next/image";
import { getSiteSettings } from "@/lib/settings";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/motion/Reveal";
import { Parallax } from "@/components/motion/Parallax";

type CtaBannerProps = {
  eyebrow?: string;
  title?: string;
  description?: string;
  /** `enquire` opens the enquiry pop-up (value preselects "Enquire about"); `href` is the no-JS fallback. */
  primary?: { label: string; href: string; enquire?: string };
};

/** Compact dark CTA card that closes every inner page (the homepage keeps its larger contact section). */
export async function CtaBanner({
  eyebrow = "Get in touch",
  title = "Tell us what you're solving for.",
  description = "Private commercial enquiries — hospitals, hotels, small businesses — get a response within one business day from our expert consultants.",
  primary = { label: "Get in touch", href: "/contact", enquire: "" },
}: CtaBannerProps) {
  const contact = await getSiteSettings();
  // Art direction: a wide crop for the desktop card, the full frame for taller mobile cards.
  const common = { alt: "", sizes: "(min-width: 1600px) 1360px, 100vw", quality: 75 };
  const {
    props: { srcSet: wide },
  } = getImageProps({ ...common, src: "/images/pages/cta-banner-wide.webp", width: 1956, height: 527 });
  const {
    props: { srcSet: tall, ...img },
  } = getImageProps({ ...common, src: "/images/pages/cta-banner.webp", width: 1600, height: 893 });

  return (
    <section aria-labelledby="cta-banner-title" className="bg-white">
      <Reveal className="container-x py-16 md:py-24 lg:py-[120px]">
        <div
          className="relative isolate overflow-hidden rounded-3xl bg-[#11161d] px-6 py-12 text-white sm:px-12 sm:py-16 lg:p-[88px]"
        >
          <Parallax amount={12} className="absolute inset-x-0 -inset-y-[10%] -z-10">
            <picture>
              <source media="(min-width: 1024px)" srcSet={wide} />
              <source srcSet={tall} />
              <img {...img} alt="" loading="lazy" className="absolute inset-0 size-full object-cover opacity-40" />
            </picture>
          </Parallax>
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-[#11161d]/60 via-[#11161d]/10 to-transparent" />

          <div className="flex flex-col gap-10 xl:flex-row xl:items-end xl:justify-between xl:gap-10">
            <div className="flex max-w-[580px] flex-col gap-5">
              <p data-reveal className="font-sans text-base leading-6 font-semibold tracking-[1px] text-white/60">
                {eyebrow}
              </p>
              <h2
                data-reveal
                id="cta-banner-title"
                className="font-display text-[clamp(2.25rem,1.6rem+1.8vw,3.25rem)] leading-[1.12] font-medium tracking-[-0.5px]"
              >
                {title}
              </h2>
              <p data-reveal className="font-sans text-base leading-7 font-light sm:text-lg">
                {description}
              </p>
            </div>

            <div data-reveal className="flex flex-col items-start gap-4 xl:items-end">
              <div className="flex flex-wrap gap-2 xl:flex-nowrap">
                <Button variant="outline-light" href="/faq">
                  FAQ
                </Button>
                <Button variant="outline-light" href={contact.whatsappHref} target="_blank" rel="noopener noreferrer">
                  WhatsApp
                </Button>
                <Button href={primary.href} data-enquire={primary.enquire}>
                  {primary.label}
                </Button>
              </div>
              <p className="font-sans text-sm leading-5 text-white/85">
                Call{" "}
                <a href={contact.phoneHref} className="underline-offset-4 hover:text-white hover:underline">
                  {contact.phoneDisplay}
                </a>
                {"  ·  "}Reply within one business day
              </p>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
