import { getSiteSettings } from "@/lib/settings";

/** `mailto:` link to the site email from the CMS settings. */
export async function EmailLink({ className }: { className?: string }) {
  const { email } = await getSiteSettings();
  return (
    <a href={`mailto:${email}`} className={className}>
      {email}
    </a>
  );
}

/** `tel:` link to the site phone number from the CMS settings. */
export async function PhoneLink({ className }: { className?: string }) {
  const { phoneHref, phoneDisplay } = await getSiteSettings();
  return (
    <a href={phoneHref} className={className}>
      {phoneDisplay}
    </a>
  );
}

/** Office address from the CMS settings on one line, comma separated. */
export async function AddressText() {
  const { address } = await getSiteSettings();
  return <>{address.lines.join(", ")}</>;
}
