"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import clsx from "clsx";
import { formatDate, type Post } from "@/lib/media";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import Link from "next/link";
import { PostCard } from "@/components/media/PostCard";
import { MediaFrame } from "@/components/motion/MediaFrame";

const PAGE = 6;

/** Filter chips (when there are `filters`), a featured story and a card grid with "Load more" (no pagination). */
export function PostListing({ posts, base, filters, noun }: { posts: Post[]; base: string; filters: string[]; noun: [string, string] }) {
  const [filter, setFilter] = useState("All");
  const [count, setCount] = useState(PAGE);
  const grid = useRef<HTMLUListElement>(null);

  const filtered = useMemo(() => (filter === "All" ? posts : posts.filter((p) => p.category === filter)), [filter, posts]);
  const [featured, ...rest] = filtered;
  const shown = rest.slice(0, count);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.from("[data-card]", { y: 32, autoAlpha: 0, stagger: 0.06, duration: 0.9 });
      });
    },
    { scope: grid, dependencies: [filter], revertOnUpdate: true },
  );

  return (
    <>
      <section aria-label="Filters" className="bg-white">
        <div className="container-x flex flex-col gap-4 pt-10 pb-8 sm:flex-row sm:items-center sm:justify-between md:pt-14">
          <div role="group" aria-label={`Filter ${noun[1]}`} className={clsx("flex flex-wrap gap-2", !filters.length && "hidden")}>
            {["All", ...filters].map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => {
                  setFilter(f);
                  setCount(PAGE);
                }}
                className={clsx(
                  "rounded-full border px-4 py-2.5 font-sans text-base leading-6 transition-colors",
                  filter === f ? "border-ink bg-ink text-white" : "border-black/15 hover:border-ink",
                )}
              >
                {f}
              </button>
            ))}
          </div>
          <p className="font-sans text-sm leading-5 text-black/55" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? noun[0] : noun[1]}
          </p>
        </div>
      </section>

      <section aria-label={noun[1]} className="bg-white">
        <div className="container-x flex flex-col gap-8 pb-16 md:pb-24 lg:pb-[120px]">
          {featured && (
            <Link href={`${base}/${featured.slug}`} className="group grid bg-mist lg:grid-cols-[800fr_560fr]">
              <MediaFrame parallax={false} className="aspect-[800/460] bg-[#e3e8ee]">
                {featured.image && (
                  <Image
                    src={featured.image.src}
                    alt={featured.image.alt}
                    fill
                    sizes="(min-width: 1024px) 800px, 100vw"
                    className="object-cover transition-transform duration-[1.2s] ease-out-expo group-hover:scale-105"
                    style={{ objectPosition: featured.image.position ?? "50% 50%" }}
                  />
                )}
              </MediaFrame>
              <div className="flex flex-col justify-center gap-4 p-7 sm:p-12">
                <p className="font-sans text-xs leading-4 font-semibold tracking-[1.5px] text-brand uppercase">{featured.category ? `Featured · ${featured.category}` : "Featured"}</p>
                <h2 className="font-display text-[clamp(1.75rem,1.3rem+1.2vw,2.25rem)] leading-[1.25] font-normal">{featured.title}</h2>
                {featured.excerpt && <p className="font-sans text-base leading-7 font-light md:text-lg">{featured.excerpt}</p>}
                <p className="font-sans text-sm leading-5 text-black/55">
                  {featured.event ? `${featured.event.when} · ${featured.event.venue}` : `${formatDate(featured.date)}${featured.readTime ? ` · ${featured.readTime}` : ""}`}
                </p>
                <span className="mt-1 inline-flex w-fit items-center gap-2 rounded-3xl bg-black py-3 pr-3 pl-5 font-sans text-base leading-6 font-bold text-white">
                  {featured.event ? "View event" : featured.readTime ? "Read article" : "Read story"}
                  <span className="flex rounded-xl bg-white p-1 text-ink transition-transform duration-300 group-hover:translate-x-0.5">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                      <path d="M3 8h9m0 0L8.5 4.5M12 8l-3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </span>
              </div>
            </Link>
          )}

          <ul ref={grid} className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((p) => (
              <li key={p.slug} data-card>
                <PostCard post={p} href={`${base}/${p.slug}`} />
              </li>
            ))}
          </ul>

          {rest.length > count && (
            <div className="flex justify-center pt-4">
              <button
                type="button"
                onClick={() => setCount((c) => c + PAGE)}
                className="rounded-3xl border border-black/15 px-6 py-3 font-sans text-base leading-6 font-bold transition-colors hover:border-ink hover:bg-ink hover:text-white"
              >
                Load more
              </button>
            </div>
          )}
          {filtered.length === 0 && (
            <div className="flex flex-col items-start gap-4 py-10">
              <p className="font-display text-2xl">Nothing here yet.</p>
              {filter !== "All" && (
                <button type="button" onClick={() => setFilter("All")} className="font-sans text-base font-bold underline underline-offset-4">
                  See all {noun[1]}
                </button>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
