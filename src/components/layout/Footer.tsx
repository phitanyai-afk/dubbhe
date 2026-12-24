import Image from "next/image";
import Link from "next/link";
import { company, footer } from "@/lib/content";
import { getSiteSettings } from "@/lib/settings";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { CookieSettingsButton } from "@/components/layout/CookieConsent";
import { Reveal } from "@/components/motion/Reveal";

export async function Footer() {
  const contact = await getSiteSettings();
  return (
    <footer
      className="text-white"
      style={{
        backgroundImage:
          "radial-gradient(120% 90% at 100% 0%, rgba(0,151,218,0.55) 0%, rgba(0,60,90,0.35) 30%, rgba(0,0,0,0) 60%), linear-gradient(#000, #000)",
      }}
    >
      <Reveal className="container-x flex flex-col gap-12 py-16 md:py-20" stagger={0.06}>
        <Link href="/" data-reveal aria-label="Dubhe Merak — home" className="w-fit">
          <Image
            src="/images/logo-dubhe-merak.png"
            alt="Dubhe Merak"
            width={1778}
            height={172}
            className="h-auto w-[280px] sm:w-[421px]"
          />
        </Link>

        <div className="flex flex-col gap-12 lg:flex-row lg:items-start lg:justify-between">
          <div data-reveal className="flex max-w-[440px] flex-col gap-4">
            <p className="font-display text-[clamp(1.75rem,1.3rem+1.2vw,2.25rem)] leading-10 font-light tracking-[-0.5px]">
              {footer.headline[0]}
              <br />
              {footer.headline[1]}
            </p>
            <p className="font-sans text-base leading-6 font-light md:text-lg">{footer.body}</p>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-10 text-sm sm:flex sm:gap-16">
            {footer.groups.map((g) => (
              <div key={g.title} data-reveal className="flex flex-col gap-4">
                <p className="font-sans font-bold tracking-[1px] text-brand uppercase">{g.title}</p>
                <ul className="flex flex-col gap-4">
                  {g.links.map((l) => (
                    <li key={l.label}>
                      {l.href.startsWith("http") ? (
                        <a href={l.href} target="_blank" rel="noopener noreferrer" className="font-sans text-muted transition-colors hover:text-white">
                          {l.label}
                        </a>
                      ) : (
                        <Link href={l.href} className="font-sans text-muted transition-colors hover:text-white">
                          {l.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div data-reveal className="flex flex-col gap-4">
              <p className="font-sans font-bold tracking-[1px] text-brand uppercase">Contact</p>
              <a href={`mailto:${contact.email}`} className="font-sans text-muted transition-colors hover:text-white">
                {contact.email}
              </a>
              <a href={contact.phoneHref} className="font-sans text-muted transition-colors hover:text-white">
                {contact.phoneDisplay}
              </a>
            </div>
          </nav>
        </div>

        <div data-reveal className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-3">
            <p className="font-sans text-sm font-bold tracking-[1px] text-brand uppercase">Follow us</p>
            <SocialLinks />
          </div>
          <div className="flex flex-col items-start text-[clamp(1.5rem,1rem+1.4vw,2rem)] sm:items-end">
            <a href={`mailto:${contact.email}`} className="font-sans font-light transition-colors hover:text-brand">
              {contact.email}
            </a>
            <a href={contact.phoneHref} className="font-sans font-medium text-brand transition-colors hover:text-white">
              {contact.phoneDisplay}
            </a>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-divider pt-6 font-sans text-xs leading-5 text-muted">
          <p className="max-w-[960px]">
            {company.legalName} · CIN {company.cin} · GSTIN {company.gstin} · Registered office: {contact.address.lines.join(", ")}
          </p>
          <div className="flex flex-col gap-4 sm:flex-row sm:justify-between">
            <p>© 2026 {company.shortName}</p>
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {footer.legal.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} {...(l.newTab && { target: "_blank", rel: "noopener noreferrer" })} className="transition-colors hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <CookieSettingsButton className="transition-colors hover:text-white" />
              </li>
              <li>Built by Phitany</li>
            </ul>
          </div>
        </div>
      </Reveal>
    </footer>
  );
}
