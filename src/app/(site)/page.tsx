import { getPageBanners } from "@/lib/banners";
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

export default async function Home() {
  const [[banner], productLines, caseStudies, industries, testimonials, settings] = await Promise.all([
    getPageBanners("home"),
    getProductLines(),
    getCaseStudyCards(3),
    getIndustryItems(),
    getTestimonialCards(3),
    getSiteSettings(),
  ]);

  return (
    <>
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
