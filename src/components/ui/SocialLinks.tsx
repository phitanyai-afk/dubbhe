import clsx from "clsx";
import { getSiteSettings, type SocialNetwork } from "@/lib/settings";

type IconName = SocialNetwork;

/** Brand glyphs, drawn as single-colour outlines so they inherit `currentColor`. */
const paths: Record<IconName, React.ReactNode> = {
  facebook: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
  x: <path d="M4 4l6.6 8.8L4.3 20h1.5l5.5-6.2L15.9 20H20l-7-9.3L18.9 4h-1.5l-5 5.7L8.1 4H4z" />,
  linkedin: (
    <>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </>
  ),
  youtube: (
    <>
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3z" />
    </>
  ),
  instagram: (
    <>
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <path d="M17.5 6.5h.01" />
    </>
  ),
};

export function SocialIcon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={clsx("size-5", className)}
    >
      {paths[name]}
    </svg>
  );
}

/** Row of round social buttons from the CMS settings. `tone="dark"` for dark backgrounds. */
export async function SocialLinks({ tone = "dark", className }: { tone?: "dark" | "light"; className?: string }) {
  const { socials } = await getSiteSettings();
  if (!socials.length) return null;
  return (
    <ul className={clsx("flex flex-wrap items-center gap-2", className)}>
      {socials.map((s) => (
        <li key={s.icon}>
          <a
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Dubhe Merak on ${s.label}`}
            className={clsx(
              "flex size-10 items-center justify-center rounded-full border transition-[color,background-color,border-color,scale] duration-300 active:scale-95",
              tone === "dark"
                ? "border-white/20 text-white/80 hover:border-white hover:bg-white hover:text-ink"
                : "border-black/15 text-ink hover:border-ink hover:bg-ink hover:text-white",
            )}
          >
            <SocialIcon name={s.icon} className="size-[18px]" />
          </a>
        </li>
      ))}
    </ul>
  );
}
