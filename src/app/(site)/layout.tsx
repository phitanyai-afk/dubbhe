import { getNavLinks } from "@/lib/nav";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CookieConsent } from "@/components/layout/CookieConsent";
import { EnquiryModal } from "@/components/forms/EnquiryModal";

/** Shared chrome for every page: skip link, navbar and footer. */
export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const links = await getNavLinks();

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-white px-4 py-2 text-ink focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        Skip to content
      </a>
      <Navbar links={links} />
      <main id="main">{children}</main>
      <Footer />
      <CookieConsent />
      <EnquiryModal />
    </>
  );
}
