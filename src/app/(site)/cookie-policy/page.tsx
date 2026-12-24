import type { Metadata } from "next";
import Link from "next/link";
import { EmailLink } from "@/components/ui/SiteContact";
import { LegalPage, type LegalSection } from "@/components/inner/LegalPage";
import { CookieSettingsButton } from "@/components/layout/CookieConsent";
import { getPage, pageMetadata } from "@/lib/pages";
import { getBannerHero } from "@/lib/banners";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getPage("cookie-policy"), {
    path: "/cookie-policy",
    title: "Cookie Policy",
    description: "Which cookies the Dubhe Merak website uses, why, and how to change your choice.",
  });
}

const rows = [
  ["dm-cookie-consent", "This site", "Essential", "Remembers your cookie choice", "Until you clear it"],
  ["Google Maps cookies", "Google", "Embedded content", "Loads the office map on the Contact page", "Set by Google"],
  ["YouTube cookies", "Google", "Embedded content", "Plays product videos", "Set by Google"],
  ["Analytics", "To be confirmed", "Analytics", "Counts visits anonymously (only if analytics is added)", "—"],
] as const;

const sections: LegalSection[] = [
  {
    id: "what",
    title: "What cookies are",
    body: <p>Cookies are small files a website stores in your browser. Some are needed for the site to work; others are optional and only set with your consent.</p>,
  },
  {
    id: "which",
    title: "Cookies we use",
    body: (
      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] border-collapse text-left text-sm leading-5">
          <thead>
            <tr className="border-b border-black/15 font-sans text-xs tracking-[1px] text-black/55 uppercase">
              {["Cookie", "Provider", "Type", "Purpose", "Duration"].map((h) => (
                <th key={h} scope="col" className="py-3 pr-4 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r[0]} className="border-b border-black/8">
                {r.map((c, i) => (
                  <td key={i} className="py-3 pr-4 align-top">
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ),
  },
  {
    id: "choice",
    title: "Your choice",
    body: (
      <>
        <p>When you first visit, a small notice lets you accept, reject or customise optional cookies. Essential cookies are always on.</p>
        <p>
          You can change your choice at any time: <CookieSettingsButton className="font-medium text-ink underline underline-offset-2" />.
        </p>
      </>
    ),
  },
  {
    id: "more",
    title: "More information",
    body: (
      <p>
        See our <Link href="/privacy-policy" target="_blank" rel="noopener noreferrer">Privacy Policy</Link> or write to <EmailLink />.
      </p>
    ),
  },
];

export default async function CookiePolicyPage() {
  // Hero from the Page Banners module ("cookie-policy"); built-in heading and a plain navy band where it has none.
  const [banner, page] = await Promise.all([getBannerHero("cookie-policy"), getPage("cookie-policy")]);
  return (
    <LegalPage banner={banner} page={page} title="Cookie Policy" intro="Which cookies we use and how to change your choice." updated="4 December 2026" sections={sections}>
      <p className="mt-8 font-sans text-base leading-7 font-light text-black/80">
        You can change your choice at any time: <CookieSettingsButton className="font-medium text-ink underline underline-offset-2" />.
      </p>
    </LegalPage>
  );
}
