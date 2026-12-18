import Image from "next/image";
import clsx from "clsx";
import { Button } from "@/components/ui/Button";
import { MediaFrame } from "@/components/motion/MediaFrame";

export type ProductCardData = {
  name: string;
  spec: string;
  href: string;
  image?: { src: string; alt: string };
};

/** Three-up product card grid used on the Technology pages. */
export function ProductCards({ cards, dark }: { cards: ProductCardData[]; dark?: boolean }) {
  return (
    <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((card) => (
        <li key={card.name} data-reveal className={clsx("group flex flex-col", dark ? "border border-white/10 bg-white/4" : "bg-[#f4f5f7]")}>
          {card.image && (
            <MediaFrame parallax={false} className="aspect-[432/380]">
              <Image
                src={card.image.src}
                alt={card.image.alt}
                fill
                sizes="(min-width: 1024px) 432px, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition-transform duration-[1.2s] ease-out-expo group-hover:scale-105"
              />
            </MediaFrame>
          )}
          <div className="flex flex-1 flex-col gap-3 p-8">
            <h3 className={clsx("font-display text-[32px] leading-10 font-normal", dark && "text-white")}>{card.name}</h3>
            {card.spec && (
              <p className={clsx("font-sans text-base leading-6 font-light", dark ? "text-white/75" : "text-black/75")}>{card.spec}</p>
            )}
            <div className="mt-auto pt-1">
              <Button variant={dark ? "outline-light" : "outline"} href={card.href}>
                Explore
              </Button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
