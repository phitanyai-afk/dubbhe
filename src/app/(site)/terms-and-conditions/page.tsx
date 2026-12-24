import type { Metadata } from "next";
import Link from "next/link";
import { company } from "@/lib/content";
import { EmailLink } from "@/components/ui/SiteContact";
import { LegalPage, type LegalSection } from "@/components/inner/LegalPage";
import { getPage, pageMetadata } from "@/lib/pages";
import { getBannerHero } from "@/lib/banners";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getPage("terms-and-conditions"), {
    path: "/terms-and-conditions",
    title: "Terms of Use",
    description: "The terms that apply when you use the Dubhe Merak website, including product information, enquiries and intellectual property.",
  });
}

// Draft for legal review, including the site-implementation conditions raised in the 03 Dec meeting.
const sections: LegalSection[] = [
  {
    id: "acceptance",
    title: "Acceptance",
    body: (
      <p>
        This website is operated by {company.legalName} (&ldquo;DMPL&rdquo;, &ldquo;we&rdquo;). By using it, you accept these terms. If you do not agree, please do not use the site.
      </p>
    ),
  },
  {
    id: "product-information",
    title: "Product information",
    body: (
      <ul>
        <li>Specifications, capacities and images are indicative and may change without notice.</li>
        <li>Performance depends on site conditions and the quality of the raw water or effluent.</li>
        <li>Nothing on this site is an offer. Prices and terms are given only in a written quotation.</li>
      </ul>
    ),
  },
  {
    id: "site-conditions",
    title: "Site implementation conditions",
    body: (
      <ul>
        <li>The owner is responsible for the inlet quality and quantity stated at the time of order, and for maintaining the conditions the system was designed for.</li>
        <li>For wastewater plants, the owner obtains any Consent to Establish and Consent to Operate required by the State Pollution Control Board.</li>
        <li>Applicable discharge standards (CPCB, KSPCB or local authority) are confirmed for each project in the written proposal.</li>
        <li>Technical assistance, plans and certificates are provided as set out in the sales contract.</li>
      </ul>
    ),
  },
  { id: "enquiries", title: "Enquiries", body: <p>Sending an enquiry or service request does not create a contract or obligation on either side.</p> },
  {
    id: "ip",
    title: "Intellectual property",
    body: (
      <ul>
        <li>Site content, photographs, diagrams and brochures belong to DMPL.</li>
        <li>Dubhe Merak, Dubhe Richus, Bayaweaver, Tusker Gold and Narwhal Steller are DMPL brand names.</li>
        <li>Third-party names and logos belong to their respective owners.</li>
      </ul>
    ),
  },
  { id: "downloads", title: "Brochures and downloads", body: <p>Brochures are provided for evaluating our products only. Please do not copy or redistribute them.</p> },
  { id: "acceptable-use", title: "Acceptable use", body: <p>Do not scrape, hack, overload or misuse the site, or submit false or spam enquiries.</p> },
  { id: "third-party", title: "Third-party links", body: <p>WhatsApp, YouTube, Google Maps and our social media pages are run by other companies and have their own terms.</p> },
  {
    id: "liability",
    title: "Disclaimer and limitation of liability",
    body: <p>The site is provided &ldquo;as is&rdquo;. DMPL is not liable for decisions made on the basis of website content alone; please rely on the written proposal for your site.</p>,
  },
  { id: "warranties", title: "Product warranties and AMC", body: <p>Warranties and annual maintenance terms are governed by your sales contract, not these terms.</p> },
  { id: "law", title: "Governing law", body: <p>These terms are governed by the laws of India. Courts at Kochi (Ernakulam) have exclusive jurisdiction.</p> },
  {
    id: "changes",
    title: "Changes and contact",
    body: (
      <p>
        We may update these terms; the date above shows the latest version. Questions: <EmailLink />. See also our{" "}
        <Link href="/privacy-policy" target="_blank" rel="noopener noreferrer">Privacy Policy</Link>.
      </p>
    ),
  },
];

export default async function TermsPage() {
  // Hero from the Page Banners module ("terms-and-conditions"); built-in heading and a plain navy band where it has none.
  const [banner, page] = await Promise.all([getBannerHero("terms-and-conditions"), getPage("terms-and-conditions")]);
  return <LegalPage banner={banner} page={page} title="Terms of Use" intro="The terms that apply when you use this website." updated="4 December 2026" sections={sections} />;
}
