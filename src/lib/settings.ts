import { cacheLife } from "next/cache";
import { api } from "@/lib/api";
import { company, contact, socials as fallbackSocials } from "@/lib/content";

/** `GET /settings` payload (see the API's OpenAPI spec at /docs). Unconfigured values are null. */
export type ApiSettings = {
  name: string;
  tagline: string | null;
  contact: {
    email: string | null;
    phone: string | null;
    whatsapp: string | null;
    address: string | null;
    map_url: string | null;
  };
  social: Record<SocialNetwork, string | null>;
  footer_text: string | null;
  analytics: { google_analytics_id: string | null };
};

export type SocialNetwork = "facebook" | "x" | "linkedin" | "youtube" | "instagram";
export type SocialLink = { label: string; href: string; icon: SocialNetwork };

export type SiteSettings = {
  email: string;
  phoneDisplay: string;
  phoneHref: string;
  whatsappHref: string;
  address: {
    lines: string[];
    /** Search text for Google Maps. */
    mapQuery: string;
    /** Link to the office on Google Maps. */
    mapUrl: string;
    /** Iframe `src` for the embedded map. */
    embedUrl: string;
  };
  socials: SocialLink[];
};

/** Display order and labels for the social row. */
const networks: { icon: SocialNetwork; label: string }[] = [
  { icon: "facebook", label: "Facebook" },
  { icon: "x", label: "X (Twitter)" },
  { icon: "linkedin", label: "LinkedIn" },
  { icon: "youtube", label: "YouTube" },
  { icon: "instagram", label: "Instagram" },
];

const clean = (v: string | null | undefined) => v?.trim() || null;
const digits = (v: string) => v.replace(/[^\d]/g, "");

const telHref = (phone: string) => `tel:${phone.trim().startsWith("+") ? "+" : ""}${digits(phone)}`;

/** The CMS may hold a number ("+91 98765 43210") or a ready-made wa.me / api.whatsapp.com link. */
const whatsappHref = (v: string) => (/^https?:\/\//i.test(v) ? v : `https://wa.me/${digits(v)}`);

const mapsSearch = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const mapsEmbed = (q: string) => `https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed`;
const isEmbedUrl = (url: string) => /\/maps\/embed|[?&]output=embed/.test(url);

/** Address from the CMS: one line per newline, otherwise kept as a single line. */
const addressLines = (address: string) =>
  address
    .split(/\r?\n/)
    .map((l) => l.trim().replace(/,$/, ""))
    .filter(Boolean);

function toSiteSettings(api: ApiSettings | null): SiteSettings {
  const c = api?.contact;
  const email = clean(c?.email);
  const phone = clean(c?.phone);
  const whatsapp = clean(c?.whatsapp);
  const address = clean(c?.address);
  const mapUrl = clean(c?.map_url);

  const lines = address ? addressLines(address) : [...company.address.lines];
  const mapQuery = address ? lines.join(", ") : company.address.mapQuery;

  // Once the CMS lists any profile, show only those; until then keep the built-in links.
  const cmsSocials = networks.flatMap((n) => {
    const href = clean(api?.social?.[n.icon]);
    return href ? [{ ...n, href }] : [];
  });

  return {
    email: email ?? contact.email,
    phoneDisplay: phone ?? contact.phoneDisplay,
    phoneHref: phone ? telHref(phone) : contact.phoneHref,
    // Fall back to the phone number when WhatsApp isn't set separately.
    whatsappHref: whatsapp ? whatsappHref(whatsapp) : phone ? whatsappHref(phone) : contact.whatsappHref,
    address: {
      lines,
      mapQuery,
      mapUrl: mapUrl && !isEmbedUrl(mapUrl) ? mapUrl : mapsSearch(mapQuery),
      embedUrl: mapUrl && isEmbedUrl(mapUrl) ? mapUrl : mapsEmbed(mapQuery),
    },
    socials: cmsSocials.length ? cmsSocials : fallbackSocials.map((s) => ({ ...s })),
  };
}

async function fetchSettings(): Promise<ApiSettings> {
  "use cache";
  cacheLife("minutes");
  const { data } = await api<{ data: ApiSettings }>("settings");
  return data;
}

/**
 * Contact details and social links for the whole site. Values set in the CMS
 * win; anything left empty (or an unreachable API) falls back to `lib/content`.
 */
export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    return toSiteSettings(await fetchSettings());
  } catch (err) {
    console.error("Failed to load site settings", err);
    return toSiteSettings(null);
  }
}
