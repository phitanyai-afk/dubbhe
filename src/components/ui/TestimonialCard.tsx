import Image from "next/image";

/** A testimonial card; the brand logo and star rating show only when set. */
export type Testimonial = {
  quote: string;
  name: string;
  role?: string;
  /** Whole stars, 1–5. */
  rating?: number;
  logo?: { src: string; alt: string };
  photo?: string;
};

const STAR = "M6 0L7.76336 3.57295L11.7063 4.1459L8.85317 6.92705L9.52671 10.8541L6 9L2.47329 10.8541L3.14683 6.92705L0.293661 4.1459L4.23664 3.57295L6 0Z";

/** Five stars, the first `rating` filled (same artwork as the design's star strip). */
function Stars({ rating }: { rating: number }) {
  return (
    <svg role="img" aria-label={`${rating} out of 5 stars`} width={72} height={12} viewBox="0 0 72 12" className="shrink-0">
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={STAR} transform={`translate(${i * 15} 0)`} fill={i < rating ? "#FB9826" : "#D9D9D9"} />
      ))}
    </svg>
  );
}

/** White quote card; on hover/focus the customer's portrait fills it. Used on Home and /testimonials. */
export function TestimonialCard({ t }: { t: Testimonial }) {
  return (
    <figure
      tabIndex={0}
      className="group relative flex h-full min-h-[300px] flex-col justify-between gap-10 overflow-hidden bg-white p-8 text-black transition-shadow duration-500 ease-out-expo outline-none hover:shadow-[0_20px_40px_rgba(0,0,0,0.4)] focus-visible:shadow-[0_20px_40px_rgba(0,0,0,0.4)]"
    >
      {/* Hover state: the customer's portrait fills the card. */}
      {t.photo && (
        <div
          aria-hidden
          className="absolute inset-0 scale-110 opacity-0 transition-[opacity,scale] duration-700 ease-out-expo group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100"
        >
          <Image src={t.photo} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/0 to-black/50" />
          <div className="absolute inset-0 bg-black/25" />
        </div>
      )}

      {(t.logo || !!t.rating) && (
        <div className="relative flex items-center justify-between">
          {/* CMS logos come in any size: fit them to the design's 97×48 slot, left-aligned. */}
          <span className="relative flex h-12 w-[97px] items-center">
            {t.logo && (
              <Image
                src={t.logo.src}
                alt={t.logo.alt}
                fill
                sizes="97px"
                className="object-contain object-left transition-[filter] duration-500 group-hover:brightness-0 group-hover:invert group-focus-visible:brightness-0 group-focus-visible:invert"
              />
            )}
          </span>
          {!!t.rating && <Stars rating={t.rating} />}
        </div>
      )}

      <div className="relative mt-auto flex flex-col gap-4">
        <blockquote className="font-display text-xl leading-6 font-normal transition-colors duration-500 group-hover:text-white group-focus-visible:text-white">
          {t.quote}
        </blockquote>
        <figcaption className="flex items-center gap-2.5">
          {t.photo && (
            <span className="relative size-[60px] shrink-0 overflow-hidden rounded-full transition-[opacity,width] duration-500 group-hover:w-0 group-hover:opacity-0 group-focus-visible:w-0 group-focus-visible:opacity-0">
              <Image src={t.photo} alt="" fill sizes="60px" className="object-cover object-[50%_25%]" />
            </span>
          )}
          <span className="flex flex-col tracking-[-0.5px] transition-colors duration-500 group-hover:text-white group-focus-visible:text-white">
            <span className="font-sans text-base leading-5 font-semibold">{t.name}</span>
            {t.role && (
              <span className="font-sans text-sm leading-5 font-medium opacity-50 group-hover:opacity-80">
                {t.role}
              </span>
            )}
          </span>
        </figcaption>
      </div>
    </figure>
  );
}
