# Dubhe Merak — website

Next.js build of the Figma designs: the locked homepage (**Home – v3, client comments 07 Oct**) and the eight inner pages (**About, Technology, Products, Product – Bayaweaver, Applications, Case studies, Case study – Hotel Kochi, Contact – v1**).

**Stack:** Next.js 16 (App Router, Turbopack) · TypeScript · Tailwind CSS v4 · GSAP + ScrollTrigger (`@gsap/react`) · Lenis smooth scroll · `next/font/local` · `next/image`

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
```

Optional: set `NEXT_SITE_URL` (e.g. `https://www.dubhemerak.com`) so Open Graph URLs resolve correctly on Vercel.

## Structure

```
src/
  app/
    layout.tsx        fonts, metadata (title template), Lenis
    globals.css       Tailwind v4 @theme tokens (colours, fonts, easing), Lenis CSS, container utility
    (site)/
      layout.tsx      skip link, Navbar, Footer — shared by every page
      page.tsx        homepage — composes the sections in order
      about/ technology/ products/ products/[slug]/ applications/
      case-studies/ case-studies/hotel-kochi/ contact/
                      inner pages — each page's copy sits at the top of its page.tsx
  lib/
    content.ts        ALL homepage copy, links, product data — edit text here, not in components
    fonts.ts          Kanit (display) + 42dot Sans (body), self-hosted from src/fonts
    gsap.ts           plugin registration + shared defaults + reduced-motion query
  components/
    layout/           Navbar, Footer
    sections/         Hero, Stats, ProductLine, BrandMarquee, AboutLead, CaseStudies,
                      Testimonials, Industries, ContactCta
    motion/           SmoothScroll (Lenis), Reveal (scroll-in stagger), Parallax
    inner/            PageHero, CtaBanner, Split/SplitText, Photo, VideoPlaceholder, CheckList, Placeholder,
                      Gallery, VideoCards, KeyPoint, CaseStudyGrid (filters), EnquiryForm
    ui/               Button (pill + icon chip; Link for internal paths), MaskIcon, SectionHeading/Eyebrow, CaseStudyCard
public/images/        assets exported from Figma (photos as WebP, logos/icons as SVG/PNG)
```

## Design tokens

Defined in `globals.css` and used as Tailwind classes:

| Token | Value | Class |
|---|---|---|
| Brand blue | `#0097DA` | `text-brand`, `bg-brand` |
| Ink | `#191818` | `text-ink`, `bg-ink` |
| Outline | `#2D2C2C` | `border-line` |
| Mist (About bg) | `#E8EDF1` | `bg-mist` |
| Muted (footer links) | `#9CA3AF` | `text-muted` |
| Display font | Kanit | `font-display` |
| Body font | 42dot Sans | `font-sans` |

Content width matches Figma: 1360px inside 120px gutters at the 1600px canvas (`container-x` utility), stepping down to 20/32/48px gutters on smaller screens.

## Motion

All animation is in client components via `useGSAP` and runs only under `prefers-reduced-motion: no-preference` — with reduced motion the page renders fully static, and everything is visible without JavaScript.

| Where | What |
|---|---|
| Hero | Image settles from 1.15× scale, headline lines mask-reveal, supporting copy fades up; parallax drift on scroll |
| Navbar | Staggers in on load; frosted once scrolled; hides on scroll down, returns on scroll up; full-screen menu below 1024px |
| Stats | Icons pop in; `33` counts up, `0%` and `0w` count down from 100 |
| Products | Each 100svh block pins (desktop) and the next slides over it while the previous dims; images ease from 1.12×; Narwhal Steller product rises over its background |
| Brand marquee | Seamless GSAP loop; eases to a stop on hover |
| Sections | `[data-reveal]` children stagger up when scrolled into view |
| About / Contact | Image parallax |
| Case studies / Industries | Image zoom on hover |
| Testimonials | Hover/focus swaps the card to the client's portrait with white text (Figma hover state) |

## Inner pages

| Route | Notes |
|---|---|
| `/about` | Story, stats, two divisions, leadership (named, portrait placeholders), full-width team photo placeholder |
| `/technology` | Overview with two technology cards |
| `/technology/wastewater-treatment`, `/technology/domestic-water-treatment` | One page per technology: banner, process cycle, explainer split, systems that use it |
| `/products` | Family intro bands (logo, copy, photos) followed by the full-height product blocks — Dubhe Merak first, then Dubhe Richus |
| `/products/[slug]` | Six product pages from one template (`components/product/ProductDetail.tsx`) fed by `lib/products.ts`. Brochure buttons download the family PDF from `public/brochures/`. |
| `/applications` | Four application rows with jump links, then the industries grid |
| `/case-studies`, `/case-studies/hotel-kochi` | Filterable grid and the case study template |
| `/news-events`, `/news-events/[slug]` | Filterable listing (featured + grid + Load more) and the article/event template, fed by `lib/media.ts` |
| `/blog`, `/blog/[slug]` | Same listing and article template for blog posts |
| `/testimonials` | All testimonial cards |
| `/faq` | Grouped accordion from `lib/faq.ts` |
| `/contact` | Enquiry form, contact card (address with PIN, socials, CIN/GSTIN), service request form + Cal.com booking, click-to-load map |
| `/privacy-policy`, `/terms-and-conditions`, `/cookie-policy` | Legal pages on one template (`components/inner/LegalPage.tsx`). Copy (one numbered section per H2), title and SEO come from the CMS Pages module; the built-in drafts (for legal review) show until a page has content there |
| 404 | Branded `app/not-found.tsx` |

The navbar has dropdowns for Technology, Products and Media. Every inner page ends with the compact **CTA banner** (WhatsApp, Get in touch, Read FAQs); the homepage keeps its larger contact section, also with an FAQ button. A small cookie toast (Accept / Reject / Customise / View details) stores the choice in `localStorage`; Google Maps only loads on click or with "embedded content" consent.

## Content notes

- **Forms (design build):** the enquiry and service-request forms validate (including the Terms/Privacy checkbox) and flip to a success card — nothing is sent yet. Wire `onSubmit` to the Laravel back end.
- **Placeholder data to replace** (all in `lib/content.ts` unless noted): CIN, GSTIN, patent application number, grievance officer, social profile URLs, Calendly service-booking link (`serviceBookingLink`), event ticket links (`event.tickets` in `lib/media.ts`, "#" for now), the road name in the address, all News & events and Blog posts (`lib/media.ts`), FAQ answers (`lib/faq.ts`).
- **Placeholders** (dashed boxes / play buttons): leadership portraits, team photo, Narwhal Steller diagram and all videos. Gallery tiles without a photo are hidden.
- **Brochures:** product pages link to the existing family brochures (compressed copies in `public/brochures/`) until per-model PDFs are supplied.
- **Claims and wording** follow the corrective action register (Nov 2026) and the 03 Dec meeting: "drinking water" → "domestic water"; no CE mark, "Made in India", "patent pending"; no "Soundless/EcoSilence", "eco friendly", "renewable" or "maintenance-free"; "no added chemicals" instead of "chemical-free" (ozone disclosed on Tusker Gold); units in L/day, kg, cm, m³/day; sentence-case buttons. Bayaweaver line-up capacities (7–50 kL/day) and the Commercial cylinder count still need technical confirmation.
- **Product specs follow the client brochures** (STP brochure + Dubhe Richus brochure), which override the earlier wireframes where they disagree: Tusker Gold is model 1724 at 602 × 289.5 × 210.8 cm / ≈ 22,680 kg (the wireframe had Bayaweaver's figures); the 14 "merits" sit under Tusker Gold; Bayaweaver shows its own "Features at a glance" (80.5 × 70.5 × 158 cm, ≈ 203 kg). Domestic-water specs come from the Richus brochure table. Prices are not shown (removed in Figma).
- **Product images** in `public/images/products/` are cropped from the brochure spreads and the two annotated diagram pages supplied by the client. Narwhal Steller's diagram is still a placeholder.
- `sitemap.xml` and `robots.txt` are generated from the routes (set `NEXT_SITE_URL` on Vercel).
- Phone (+91 98479 22777), WhatsApp (`wa.me/919847922777`) and email links are live.
- Copy written for this build (per review): testimonials subtitle, footer headline ("Engineered for tomorrow. Trusted since 1993.").
- Hero uses a still image; to switch to video later, swap the `<Image>` in `components/sections/Hero.tsx` for a muted, looping `<video>` with the image as `poster`.
- Product banner photos for Tusker Gold, Medium, Standard and Commercial were replaced with the client's new renders (1672×941). Standard now sits left-aligned like the others, since its photo places the unit on the right. The first case-study photo is still a low-res crop — worth requesting a higher-res original.
