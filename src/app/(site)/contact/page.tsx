import type { Metadata } from "next";
import Image from "next/image";
import { company, serviceBookingLink } from "@/lib/content";
import { getSiteSettings } from "@/lib/settings";
import { getPage, pageMetadata } from "@/lib/pages";
import { PageHero } from "@/components/inner/PageHero";
import { EnquiryForm } from "@/components/inner/EnquiryForm";
import { MapEmbed } from "@/components/inner/MapEmbed";
import { sectionY } from "@/components/inner/blocks";
import { RichText } from "@/components/ui/RichText";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { JsonLd } from "@/components/seo/JsonLd";
import { getBannerHero } from "@/lib/banners";

export async function generateMetadata(): Promise<Metadata> {
  const [{ phoneDisplay }, page] = await Promise.all([getSiteSettings(), getPage("contact")]);
  return pageMetadata(page, {
    path: "/contact",
    title: "Contact",
    description: `Send Dubhe Merak an enquiry, book a service visit, call ${phoneDisplay} or message us on WhatsApp. Commercial enquiries get a response within one business day.`,
  });
}

const label = "font-sans text-xs leading-4 font-semibold tracking-[1.5px] text-brand uppercase";

export default async function ContactPage() {
  // Hero from the Page Banners module ("contact"); built-in image / heading / subheading where it has none.
  const banner = await getBannerHero("contact");
  const [contact, page] = await Promise.all([getSiteSettings(), getPage("contact")]);
  const content = page?.content?.trim();

  return (
    <>
      <JsonLd data={page?.seo?.json_ld} />
      <PageHero
        compact
        image={banner.image ?? { src: "/images/pages/technology-banner.webp", alt: "", position: "60% 50%" }}
        crumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]}
        title={banner.heading ?? "Tell us what you're solving for."}
        description={
          banner.subheading ??
          (page?.excerpt?.trim() ||
            "Private commercial enquiries — hospitals, hotels, small businesses or anything else. Get a response within one business day.")
        }
      />

      <section id="contact" aria-labelledby="enquiry-title" className="scroll-mt-24 bg-white">
        <Reveal className={`container-x grid gap-12 lg:grid-cols-[760fr_504fr] lg:gap-24 ${sectionY}`}>
          <div className="flex flex-col gap-6">
            <Eyebrow data-reveal>Get in touch</Eyebrow>
            <h2 id="enquiry-title" data-reveal className="-mt-4 font-display text-[clamp(1.875rem,1.2rem+2vw,2.5rem)] leading-[1.3]">
              Send us an enquiry
            </h2>
            <p data-reveal className="-mt-2 mb-2 font-sans text-base leading-6 font-light md:text-lg">
              Share a few details and the right specialist will get back to you.
            </p>
            {/* Optional copy from the CMS page (e.g. office notes); nothing until it's filled in. */}
            {content && <RichText html={content} className="-mt-2 mb-2" />}
            <div data-reveal>
              <EnquiryForm />
            </div>
          </div>

          <aside data-reveal aria-label="Contact details" className="flex h-fit flex-col gap-7 bg-[#080e16] px-6 py-10 text-white sm:px-10 sm:py-12">
            <div className="flex flex-col gap-2">
              <p className={label}>Brand Name</p>
              <div className="font-display text-[22px] leading-[30px] font-light hover:text-brand">
                Dubhe Richus
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <p className={label}>Legal Business Name</p>
              <div className="font-display text-[22px] leading-[30px] font-light hover:text-brand">
                New Dubhe Richus
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <p className={label}>Business Consitution</p>
              <div className="font-display text-[22px] leading-[30px] font-light hover:text-brand">
                Partnership Firm
              </div>
            </div>
            <div className="flex flex-col gap-2">
              {/* <p className={label}>Corporate office</p> */}
              <p className={label}>Registered Business Address</p>

              <address className="font-display text-[22px] leading-[30px] font-light not-italic">
                {/* <span className="block">{company.legalName}</span> */}
                {contact.address.lines.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </address>
            </div>
            <span aria-hidden className="h-px bg-white/12" />
            <div className="flex flex-col gap-2">
              <p className={label}>Email</p>
              <a href={`mailto:${contact.email}`} className="font-display text-[22px] leading-[30px] font-light hover:text-brand">
                {contact.email}
              </a>
            </div>
            <div className="flex flex-col gap-2">
              <p className={label}>Call</p>
              <a href={contact.phoneHref} className="font-display text-[22px] leading-[30px] text-brand hover:text-white">
                {contact.phoneDisplay}
              </a>
              <p className="font-sans text-sm leading-5 text-white/55">{company.hours}</p>
            </div>
            
            <div className="flex flex-wrap gap-2">
              <a
                href={contact.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-3xl bg-[#67c15e] py-3 pr-3 pl-5 font-sans text-base leading-6 font-bold text-white transition-[background-color,scale] duration-300 hover:bg-[#58b04f] active:scale-[0.97]"
              >
                WhatsApp
                <Image src="/images/icons/icon-whatsapp-white.svg" alt="" width={24} height={24} />
              </a>
              <a
                href={serviceBookingLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-3xl border border-white/60 py-3 pr-3 pl-5 font-sans text-base leading-6 font-bold text-white transition-[background-color,border-color,color,scale] duration-300 hover:border-white hover:bg-white hover:text-ink active:scale-[0.97]"
              >
                Service Support
                <svg aria-hidden width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10.75 5.09a5.5 5.5 0 0 1 6.84-2.88c.44.12.54.66.22.98L14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.11-3.1c.32-.33.86-.23.98.21a5.5 5.5 0 0 1-2.88 6.84" />
                  <path d="M13.5 13.5 5.62 21.38a2.12 2.12 0 0 1-3-3L10.5 10.5" />
                  <path d="M2 2l20 20" />
                </svg>
              </a>
            </div>
            <span aria-hidden className="h-px bg-white/12" />
            <div className="flex flex-col gap-3">
              <p className={label}>Follow us</p>
              <SocialLinks />
            </div>
            <span aria-hidden className="h-px bg-white/12" />
            <dl className="grid md:grid-cols-1 gap-4 font-sans text-sm leading-5">
              {/* <div>
                <dt className="text-white/40">CIN</dt>
                <dd className="text-white/80 break-all">{company.cin}</dd>
              </div> */}
              <div>
                <dt className="text-white/40">GSTIN</dt>
                <dd className="text-white/80 break-all">{company.gstin}</dd>
              </div>
              <div>
                <dt className="text-white/40">Nature of business</dt>
                <dd className="text-white/80 break-all">Water Treatement Solutions, Effluent Treatment Plants(ETP), Sewage Treatment Plants(STP), and related services</dd>
              </div>
            </dl>
          </aside>
        </Reveal>
      </section>

      <MapEmbed embedUrl={contact.address.embedUrl} mapUrl={contact.address.mapUrl} label={contact.address.lines.join(", ")} />
    </>
  );
}
