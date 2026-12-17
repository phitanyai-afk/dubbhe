import type { Metadata } from "next";
import { getPageBanners } from "@/lib/banners";
import { getPage, pageMetadata } from "@/lib/pages";
import { getProductLines } from "@/lib/product-lines";
import { getCaseStudyCards } from "@/lib/case-studies";
import { getIndustryItems } from "@/lib/sectors";
import { getTestimonialCards } from "@/lib/testimonials";
import { getSiteSettings } from "@/lib/settings";
import { Hero } from "@/components/sections/Hero";
import { Stats } from "@/components/sections/Stats";
import { ProductLine } from "@/components/sections/ProductLine";
import { BrandMarquee } from "@/components/sections/BrandMarquee";
import { AboutLead } from "@/components/sections/AboutLead";
import { CaseStudies } from "@/components/sections/CaseStudies";
import { Testimonials } from "@/components/sections/Testimonials";
import { Industries } from "@/components/sections/Industries";
import { ContactCta } from "@/components/sections/ContactCta";
import { JsonLd } from "@/components/seo/JsonLd";

/** CMS SEO for the home page; without it the root layout's default title and description apply. */
export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getPage("home"), { path: "/" });
}

export default async function Home() {
  const [[banner], productLines, caseStudies, industries, testimonials, settings, page] = await Promise.all([
    getPageBanners("home"),
    getProductLines(),
    getCaseStudyCards(3),
    getIndustryItems(),
    getTestimonialCards(3),
    getSiteSettings(),
    getPage("home"),
  ]);

  return (
    <>
      <JsonLd data={page?.seo?.json_ld} />
      <Hero banner={banner} />
      <Stats />
      <div id="products">
        {productLines.map((line) => (
          <ProductLine key={line.id} line={line} />
        ))}
      </div>
      <BrandMarquee phoneHref={settings.phoneHref} />
      <AboutLead />
      <CaseStudies items={caseStudies} />
      <Testimonials items={testimonials} />
      <Industries items={industries} />
      <ContactCta />
    </>
  );
}
