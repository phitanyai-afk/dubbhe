import type { Metadata } from "next";
import Link from "next/link";
import { getNavLinks } from "@/lib/nav";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { PhoneLink } from "@/components/ui/SiteContact";

export const metadata: Metadata = {
  title: "Page not found",
};

const popular = [
  { label: "Products", href: "/products" },
  { label: "Technology", href: "/technology" },
  { label: "Case studies", href: "/case-studies" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

/** Branded 404 with the site chrome, a way home and the main routes. */
export default async function NotFound() {
  const links = await getNavLinks();

  return (
    <>
      <Navbar links={links} />
      <main id="main" className="relative isolate overflow-hidden bg-[#04223f] text-white">
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{ backgroundImage: "radial-gradient(80% 70% at 85% 10%, rgba(0,151,218,0.45) 0%, rgba(4,34,63,0) 60%)" }}
        />
        <div className="container-x flex min-h-[100svh] flex-col justify-center gap-8 pt-32 pb-20">
          <p aria-hidden className="font-display text-[clamp(7rem,4rem+14vw,16rem)] leading-[0.85] font-thin tracking-[-4px] text-white/90">
            404
          </p>
          <div className="flex max-w-[640px] flex-col gap-4">
            <h1 className="font-display text-[clamp(2rem,1.4rem+2vw,3rem)] leading-tight font-medium">This page has run dry.</h1>
            <p className="font-sans text-base leading-7 font-light text-white/75 md:text-lg">
              The link may be old, or the page may have moved. Try one of these, or call us on{" "}
              <PhoneLink className="text-brand hover:text-white" />
              .
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button href="/">Back to home</Button>
            <Button variant="outline-light" href="/contact">
              Contact us
            </Button>
          </div>
          <nav aria-label="Popular pages" className="mt-6 border-t border-white/12 pt-6">
            <ul className="flex flex-wrap gap-x-8 gap-y-3">
              {popular.map((p) => (
                <li key={p.href}>
                  <Link href={p.href} className="font-sans text-base text-white/70 transition-colors hover:text-white">
                    {p.label} <span aria-hidden>→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </main>
      <Footer />
    </>
  );
}
