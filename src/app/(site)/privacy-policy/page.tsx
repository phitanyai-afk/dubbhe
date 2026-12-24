import type { Metadata } from "next";
import Link from "next/link";
import { company } from "@/lib/content";
import { EmailLink, AddressText } from "@/components/ui/SiteContact";
import { LegalPage, type LegalSection } from "@/components/inner/LegalPage";
import { getPage, pageMetadata } from "@/lib/pages";
import { getBannerHero } from "@/lib/banners";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getPage("privacy-policy"), {
    path: "/privacy-policy",
    title: "Privacy Policy",
    description: "How Dubhe Merak Private Limited collects, uses, shares and protects personal data submitted through this website.",
  });
}

// Draft for legal review. Bracketed company details are placeholders until DMPL supplies them.
const sections: LegalSection[] = [
  {
    id: "who-we-are",
    title: "Who we are",
    body: (
      <>
        <p>
          This website is operated by <strong>{company.legalName}</strong> (CIN {company.cin}), registered office at <AddressText />. This notice also covers
          our Dubhe Richus division.
        </p>
        <p>
          Questions about this notice can be sent to <EmailLink />.
        </p>
      </>
    ),
  },
  {
    id: "what-we-collect",
    title: "What we collect",
    body: (
      <ul>
        <li>
          <strong>Enquiry and service-request forms:</strong> name, email, phone, organisation, location, product, enquiry type and your message.
        </li>
        <li>
          <strong>When you contact us directly:</strong> whatever you send us by WhatsApp, phone or email.
        </li>
        <li>
          <strong>Technical data:</strong> IP address, browser and device type, collected in our hosting provider&apos;s server logs.
        </li>
        <li>
          <strong>Cookies:</strong> essential cookies only, unless you allow embedded content or analytics. See our <Link href="/cookie-policy">Cookie Policy</Link>.
        </li>
      </ul>
    ),
  },
  {
    id: "why",
    title: "Why we use it",
    body: (
      <p>
        To answer enquiries, prepare quotations, arrange site surveys, and handle installation, annual maintenance and service follow-up. We do not send marketing messages
        without your separate consent.
      </p>
    ),
  },
  {
    id: "consent",
    title: "Consent",
    body: (
      <p>
        By submitting a form you consent to these purposes. You can withdraw consent at any time by writing to <EmailLink />; we will
        stop processing your data for those purposes, except where the law requires us to keep it.
      </p>
    ),
  },
  {
    id: "sharing",
    title: "Who we share it with",
    body: (
      <ul>
        <li>Service providers who help us run the site and respond to you: website hosting, email (Zoho) and Google (Maps, and analytics if added).</li>
        <li>WhatsApp (Meta), when you choose to contact us on WhatsApp.</li>
        <li>Authorised installation or service partners, only when needed to complete your job.</li>
        <li>We never sell your personal data.</li>
      </ul>
    ),
  },
  {
    id: "transfers",
    title: "Transfer outside India",
    body: <p>Our hosting and email providers may store data on servers outside India. We use providers that apply reasonable security practices to that data.</p>,
  },
  {
    id: "retention",
    title: "How long we keep it",
    body: <p>Enquiries are kept for 24 months after our last contact with you, then deleted, unless an ongoing contract or the law requires us to keep them longer.</p>,
  },
  {
    id: "security",
    title: "Security",
    body: <p>The site is served over HTTPS, access to enquiries is restricted to staff who need it, and we follow reasonable security practices under Rule 8 of the IT (SPDI) Rules, 2011.</p>,
  },
  {
    id: "rights",
    title: "Your rights",
    body: (
      <>
        <p>You can ask us to give you a copy of your data, correct it, erase it, or stop using it. You can also nominate someone to exercise these rights for you.</p>
        <p>
          Email <a href={`mailto:${company.grievance.email}`}>{company.grievance.email}</a> with your request. We may ask you to confirm your identity first.
        </p>
      </>
    ),
  },
  {
    id: "grievance",
    title: "Grievance Officer",
    body: (
      <p>
        {company.grievance.name}, {company.legalName}, <AddressText />. Email: <a href={`mailto:${company.grievance.email}`}>{company.grievance.email}</a>.
        We respond to grievances within 30 days.
      </p>
    ),
  },
  { id: "children", title: "Children", body: <p>This website is not aimed at anyone under 18, and we do not knowingly collect their data.</p> },
  {
    id: "cookies",
    title: "Cookies",
    body: (
      <p>
        We use only the cookies needed for the site to work. Google Maps and YouTube set their own cookies only if you allow embedded content. Full details are in our{" "}
        <Link href="/cookie-policy">Cookie Policy</Link>.
      </p>
    ),
  },
  { id: "changes", title: "Changes to this notice", body: <p>We will update the date at the top of this page when this notice changes, and highlight significant changes on the website.</p> },
];

export default async function PrivacyPage() {
  // Hero from the Page Banners module ("privacy-policy"); built-in heading and a plain navy band where it has none.
  const [banner, page] = await Promise.all([getBannerHero("privacy-policy"), getPage("privacy-policy")]);
  return <LegalPage banner={banner} page={page} title="Privacy Policy" intro="How we collect, use and protect your personal data." updated="4 December 2026" sections={sections} />;
}
