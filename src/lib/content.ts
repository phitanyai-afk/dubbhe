/**
 * Homepage content. Kept in one place so copy edits and the eventual
 * move to a CMS don't touch layout code.
 */

/**
 * Company details. CIN, GSTIN, patent number, grievance officer and social
 * profile links are PLACEHOLDERS until the client supplies the real values
 * (see README "Content notes").
 */
export const company = {
  legalName: "Dubhe Merak Private Limited",
  shortName: "Dubhe Merak Pvt Ltd",
  cin: "U41000KL2020PTC000000",
  gstin: "32AAAAA0000A1Z5",
  patent: { status: "Patent pending", application: "202641000000" },
  // Road name to be confirmed against company records ("August Nursing Road" vs "August Nursing Home Road").
  address: {
    lines: ["282/20, August Nursing Home Road", "Metro Pillar No. 333, South Kalamassery", "Ernakulam, Keralam 682033, India"],
    mapQuery: "282/20 August Nursing Home Road, South Kalamassery, Ernakulam, Kerala 682033",
  },
  grievance: { name: "Grievance Officer (name to be confirmed)", email: "grievance@dubhemerak.com" },
  hours: "Monday to Saturday, 9:30 am – 6:00 pm IST",
} as const;

export const contact = {
  email: "info@dubhemerak.com",
  phoneDisplay: "+91 98479 22777",
  phoneHref: "tel:+919847922777",
  whatsappHref: "https://wa.me/919847922777",
} as const;

/** "Service support" booking page — placeholder until the client sets up their Calendly account. */
export const serviceBookingLink = "https://calendly.com/dubhemerak/service-visit";

/** "Enquire about" options in the enquiry pop-up. Product pages preselect their own name. */
export const enquirySubjects = [
  "Bayaweaver",
  "Tusker Gold",
  "Narwhal Steller",
  "Medium",
  "Standard",
  "Commercial",
  "Help me choose a system",
  "Something else",
] as const;

export const socials = [
  { label: "Facebook", href: "https://www.facebook.com/dubhemerak", icon: "facebook" },
  { label: "X (Twitter)", href: "https://x.com/dubhemerak", icon: "x" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/dubhemerak", icon: "linkedin" },
  { label: "YouTube", href: "https://www.youtube.com/@dubhemerak", icon: "youtube" },
  { label: "Instagram", href: "https://www.instagram.com/dubhemerak", icon: "instagram" },
] as const;

export type NavChild = { label: string; href: string; description?: string };
export type NavItem = {
  label: string;
  href: string;
  /** Dropdown groups. A group without a label renders as a plain list. */
  groups?: { label?: string; items: NavChild[] }[];
  footer?: NavChild;
};

export const navLinks: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  {
    label: "Technology",
    href: "/technology",
    groups: [
      {
        items: [
          { label: "Wastewater treatment", href: "/technology/wastewater-treatment", description: "Aerobic, anaerobic and physical treatment — automated." },
          { label: "Domestic water treatment", href: "/technology/domestic-water-treatment", description: "Gravity-powered filtration. No electricity needed." },
        ],
      },
    ],
    footer: { label: "Technology overview", href: "/technology" },
  },
  {
    label: "Products",
    href: "/products",
    groups: [
      {
        label: "Dubhe Merak · Wastewater",
        items: [
          { label: "Bayaweaver", href: "/products/bayaweaver", description: "Fully automatic AI water treatment." },
          { label: "Tusker Gold", href: "/products/tusker-gold", description: "Compact MBR sewage treatment plant." },
          { label: "Narwhal Steller", href: "/products/narwhal-steller", description: "High-performance effluent treatment." },
        ],
      },
      {
        label: "Dubhe Richus · Domestic water",
        items: [
          { label: "Medium", href: "/products/medium", description: "1,250 L/day · single-storey homes." },
          { label: "Standard", href: "/products/standard", description: "2,500 L/day · double-storey homes." },
          { label: "Commercial", href: "/products/commercial", description: "Customised for larger sites." },
        ],
      },
    ],
    footer: { label: "View all products", href: "/products" },
  },
  { label: "Applications", href: "/applications" },
  {
    label: "Media",
    href: "/case-studies",
    groups: [
      {
        items: [
          { label: "Case studies", href: "/case-studies", description: "Real installs, real outcomes." },
          { label: "News & events", href: "/news-events", description: "Launches, expos and company news." },
          { label: "Blog", href: "/blog", description: "Guides on water and wastewater." },
        ],
      },
    ],
  },
  { label: "Contact", href: "/contact" },
];

export const hero = {
  eyebrow: "Domestic water & wastewater treatment",
  title: "Water treatment engineered for 2040, operating in 2026.",
  cta: { label: "View our products", href: "#products" },
  supporting:
    "Gravity-powered domestic water systems with no added chemicals, and fully automatic wastewater treatment plants — engineered for hospitals, hotels and businesses that expect more.",
} as const;

export type Stat =
  | { icon: string; label: string; value: number; from: number; suffix: string }
  | { icon: string; label: string; text: string; note?: string };

export const stats: Stat[] = [
  { icon: "/images/icons/icon-customers.svg", value: 34000, from: 0, suffix: "+", label: "Happy customers" },
  { icon: "/images/icons/icon-patent.svg", text: "Patent", label: "Pending technology", note: `Appl. No. ${company.patent.application}` },
  { icon: "/images/icons/icon-no-chemicals.svg", value: 0, from: 100, suffix: "%", label: "Added chemicals" },
  { icon: "/images/icons/icon-no-electricity.svg", value: 0, from: 100, suffix: " W", label: "Electricity (Dubhe Richus)" },
];

export type Product = {
  slug: string;
  name: string;
  /** Without a logo the product name is shown as the heading. */
  logo?: { src: string; width: number; height: number; chip?: boolean };
  showName?: boolean;
  description: string;
  tags: string[];
  /** `position` is the desktop focal point; `mobilePosition` keeps the product in frame on narrow screens. */
  image: { src: string; alt: string; position?: string; mobilePosition?: string };
  overlay?: { src: string; alt: string };
  /** Detail page, once it exists. */
  href?: string;
  align?: "left" | "right";
  gradient?: string;
};

export type ProductLine = {
  id: string;
  eyebrow: string;
  title: [string, string];
  description: string;
  products: Product[];
};

export const shade =
  "linear-gradient(180deg, rgba(0,0,0,0) 50%, rgba(0,0,0,0.6) 100%), linear-gradient(90deg, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.6) 42%, rgba(0,0,0,0) 72%)";

export const richusLogo ={ src: "/images/logo-dubhe-richus.png", width: 291, height: 28, chip: true };

export const productLines: ProductLine[] = [
  {
    id: "dubhe-merak",
    eyebrow: "Dubhe Merak · Wastewater treatment",
    title: ["Dubhe Merak.", "Wastewater, reimagined."],
    description:
      "Fully automatic, AI-assisted sewage and effluent treatment plants — compact and built for commercial sites.",
    products: [
      {
        slug: "bayaweaver",
        name: "Bayaweaver",
        logo: { src: "/images/logo-bayaweaver.svg", width: 342, height: 44 },
        description:
          "A heavy-duty, fully automatic AI water treatment machine. No added treatment chemicals, low maintenance and designed for treated-water reuse.",
        tags: ["Fully automatic AI system", "No added chemicals", "Low maintenance"],
        href: "/products/bayaweaver",
        image: { src: "/images/bayaweaver.webp", alt: "Bayaweaver treatment unit installed in a sunlit apartment interior", mobilePosition: "82% 50%" },
        gradient: shade,
      },
      {
        slug: "tusker-gold",
        href: "/products/tusker-gold",
        name: "Tusker Gold",
        logo: { src: "/images/logo-tusker-gold.svg", width: 290, height: 52 },
        description:
          "A compact sewage treatment plant with low-odour operation, skid-mounted for relocation, and advanced MBR technology.",
        tags: ["Fully automatic AI system", "Skid-mounted", "Heavy-duty treatment"],
        image: { src: "/images/tusker-gold-2026.webp", alt: "Tusker Gold 1724 membrane bioreactor unit standing in still water under a spotlight", mobilePosition: "66% 50%" },
        gradient: "linear-gradient(90deg, rgba(0,0,0,0.88) 3.19%, rgba(0,0,0,0) 65.84%)",
      },
      {
        slug: "narwhal-steller",
        href: "/products/narwhal-steller",
        name: "Narwhal Steller",
        logo: { src: "/images/logo-narwhal-steller.svg", width: 328, height: 52 },
        description:
          "A high-performance effluent treatment plant — fast, reliable treatment through efficient aerobic bacteria and membrane bioreactor (MBR) technology.",
        tags: ["Effluent treatment plant", "MBR technology", "Moving rails or wheels"],
        image: { src: "/images/narwhal-steller-bg.webp", alt: "", position: "50% 71%" },
        overlay: { src: "/images/narwhal-steller-product.webp", alt: "Narwhal Steller effluent treatment plant" },
        gradient: shade,
      },
    ],
  },
  {
    id: "dubhe-richus",
    eyebrow: "Dubhe Richus · Domestic water",
    title: ["Dubhe Richus.", "Domestic water, naturally."],
    description:
      "Gravity-powered domestic water systems with no added chemicals — trusted in homes, hotels and hospitals for over three decades.",
    products: [
      {
        slug: "medium",
        href: "/products/medium",
        name: "Medium",
        showName: true,
        logo: richusLogo,
        description: "Twin-cylinder gravity filtration for single-storey homes. No electricity, no added chemicals.",
        tags: ["1,250 L/day", "Up to 1,500 sq ft single-storey house"],
        image: { src: "/images/richus-medium.webp", alt: "Dubhe Richus Medium twin-cylinder filter in a black frame against a sunlit wall", mobilePosition: "88% 50%" },
        gradient: shade,
      },
      {
        slug: "standard",
        href: "/products/standard",
        name: "Standard",
        showName: true,
        logo: richusLogo,
        description: "Our most-installed model — 2,500 litres a day for a double-storey household.",
        tags: ["2,500 L/day", "Up to 3,500 sq ft double-storey house"],
        image: { src: "/images/richus-standard.webp", alt: "Twin-cylinder Dubhe Richus Standard filter against a sunlit garden wall", mobilePosition: "88% 50%" },
        // Text sits left: the new photo places the unit on the right.
        gradient: shade,
      },
      {
        slug: "commercial",
        href: "/products/commercial",
        name: "Commercial",
        showName: true,
        logo: richusLogo,
        description: "Super Jet Technology sized to the property, built to collect treated water in bulk.",
        tags: ["Customised design", "Apartments, hotels, hospitals"],
        image: { src: "/images/commercial-2026.webp", alt: "Dubhe Richus Commercial multi-cylinder system against a sunlit wall", mobilePosition: "85% 50%" },
        gradient: shade,
      },
    ],
  },
];

export const brands = [
  { name: "Volvo", src: "/images/brands/volvo.svg", width: 130.5, height: 18 },
  { name: "Hyundai", src: "/images/brands/hyundai.svg", width: 140.25, height: 18.04 },
  { name: "Toyota", src: "/images/brands/toyota.svg", width: 108.75, height: 17.97 },
  { name: "Yamaha", src: "/images/brands/yamaha.svg", width: 82.5, height: 17.96 },
  { name: "Ford", src: "/images/brands/ford.svg", width: 50.25, height: 18.09 },
  { name: "Suzuki", src: "/images/brands/suzuki.svg", width: 92.25, height: 17.94 },
] as const;

export const about = {
  eyebrow: "About us",
  title: "Three decades of making water simple.",
  body: "Since 1993, we have built reliable water treatment. Dubhe Merak Pvt Ltd operates two divisions: Dubhe Richus (domestic water) and Dubhe Merak (wastewater). One company, two disciplines, one standard.",
  cta: { label: "Learn more about us", href: "/about" },
  image: { src: "/images/pages/about-lead.webp", alt: "A water drop shaped around the number 30, resting on a calm mountain lake" },
} as const;

export const caseStudies = [
  {
    kicker: "Hospital · Ernakulam",
    category: "Hospitals",
    href: "/case-studies",
    products: ["Tusker Gold"],
    title: "Cutting effluent non-compliance to zero",
    icon: "/images/icons/icon-trending-down.svg",
    metric: "98%",
    metricLabel: ["Reduction in", "treatment failures"],
    image: { src: "/images/case-1.webp", alt: "Lab technician sampling treated water from a stainless steel tap" },
  },
  {
    kicker: "Hotel · Kochi",
    category: "Hotels",
    href: "/case-studies/hotel-kochi",
    products: ["Tusker Gold", "Standard"],
    title: "Low-odour sewage handling in a live property",
    icon: "/images/icons/icon-calendar.svg",
    metric: "14",
    metricLabel: ["Days for install to", "full operation"],
    image: { src: "/images/case-2.webp", alt: "Stainless steel piping in a hotel plant room" },
  },
  {
    kicker: "Small business · Keralam",
    category: "Small businesses",
    href: "/case-studies",
    products: ["Standard"],
    title: "Switching to domestic water with no added chemicals",
    icon: "/images/icons/icon-rupee.svg",
    metric: "₹0",
    metricLabel: ["Ongoing chemical", "cost"],
    image: { src: "/images/case-3.webp", alt: "Young man drinking a glass of water in a kitchen" },
  },
] as const;

export const testimonials = [
  {
    quote: "“Installation was clean, the team was responsive, and the system has needed almost no maintenance.”",
    name: "Mrinalini Nair",
    role: "CEO of Toyota Kochi®",
    rating: 4,
    logo: { src: "/images/brands/toyota-card.svg", width: 97, height: 48, alt: "Toyota" },
    photo: "/images/testimonial-mrinalini.webp",
  },
  {
    quote: "“Their ability to listen, challenge assumptions, and translate ideas into a clean water treatment system.”",
    name: "Raghav Nandan",
    role: "Operations Manager of Suzuki Kerala®",
    rating: 4,
    logo: { src: "/images/brands/suzuki.svg", width: 82, height: 16, alt: "Suzuki" },
    photo: "/images/testimonial-raghav.webp",
  },
  {
    quote: "“We switched from a chemical-heavy system and haven't looked back. Simple to operate, quiet, reliable.”",
    name: "Rohan Mathew",
    role: "Manager of Yamaha Kochi®",
    rating: 5,
    logo: { src: "/images/brands/yamaha.svg", width: 73, height: 16, alt: "Yamaha" },
    photo: "/images/testimonial-rohan.webp",
  },
] as const;

export const industries = [
  {
    title: "Hospitals",
    body: "Effluent treatment designed to help meet discharge norms, and consistent domestic water for wards, labs and kitchens.",
    image: { src: "/images/industry-hospitals.webp", alt: "Surgeon washing hands at a hospital scrub sink", position: "35% 70%" },
  },
  {
    title: "Hotels & resorts",
    body: "Low-odour systems that install without disrupting the guest experience.",
    image: { src: "/images/industry-hotels.webp", alt: "Indoor hotel pool with loungers", position: "26% 50%" },
  },
  {
    title: "Malls & commercial spaces",
    body: "High-volume treatment sized for food courts, restrooms and daily footfall.",
    image: { src: "/images/industry-malls.webp", alt: "Water feature cascading in a commercial courtyard", position: "92% 61%" },
  },
  {
    title: "Flats & apartments",
    body: "Shared domestic water and sewage treatment for residential communities of every size.",
    image: { src: "/images/industry-flats.webp", alt: "Open water treatment channel at a residential plant", position: "0% 100%" },
  },
  {
    title: "Schools & colleges",
    body: "Safe, low-maintenance water for campuses, hostels and canteens.",
    image: { src: "/images/industry-schools.webp", alt: "Students walking past a drinking water fountain", position: "50% 61%" },
  },
  {
    title: "Factories & industrial",
    body: "Heavy-duty effluent treatment built around your process water and discharge norms.",
    image: { src: "/images/industry-factories.webp", alt: "Industrial effluent treatment tanks outside a factory", position: "100% 100%" },
  },
] as const;

export const footer = {
  headline: ["Engineered for tomorrow.", "Trusted since 1993."],
  body: "Private commercial enquiries — hospitals, hotels, small businesses — get a response within one business day.",
  groups: [
    {
      title: "Overview",
      links: [
        { label: "About", href: "/about" },
        { label: "Technology", href: "/technology" },
        { label: "Products", href: "/products" },
        { label: "Applications", href: "/applications" },
      ],
    },
    {
      title: "Media",
      links: [
        { label: "Case studies", href: "/case-studies" },
        { label: "News & events", href: "/news-events" },
        { label: "Blog", href: "/blog" },
        { label: "Testimonials", href: "/testimonials" },
      ],
    },
    {
      title: "Support",
      links: [
        { label: "FAQ", href: "/faq" },
        { label: "Service request", href: serviceBookingLink },
        { label: "Contact", href: "/contact" },
      ],
    },
  ],
  legal: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Use", href: "/terms" },
    { label: "Cookie Policy", href: "/cookie-policy" },
  ],
} as const;
