import type { Metadata, Viewport } from "next";
import { kanit, dotSans } from "@/lib/fonts";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import "./globals.css";
import { DEFAULT_SHARE_IMAGE } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_SITE_URL ?? "https://www.dubhemerak.com"),
  title: {
    default: "Dubhe Merak — Domestic water & wastewater treatment",
    template: "%s — Dubhe Merak",
  },
  description:
    "Gravity-powered domestic water systems and fully automatic wastewater treatment plants for hospitals, hotels and businesses. Since 1993.",
  openGraph: {
    title: "Dubhe Merak — Domestic water & wastewater treatment",
    description:
      "Gravity-powered domestic water systems and fully automatic wastewater treatment plants for hospitals, hotels and businesses.",
    images: [DEFAULT_SHARE_IMAGE],
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#04223f",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${kanit.variable} ${dotSans.variable}`}>
      {/* Browser extensions add attributes to <body> before React hydrates. Only covers this element, not its children. */}
      <body suppressHydrationWarning>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
