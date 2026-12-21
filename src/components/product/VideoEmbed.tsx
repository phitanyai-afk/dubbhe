"use client";

import { useState } from "react";
import Image from "next/image";
import clsx from "clsx";
import { MediaFrame } from "@/components/motion/MediaFrame";

/**
 * YouTube video as a still frame with a play button; the player only loads
 * (and starts) once clicked, so pages don't pay for iframes up front.
 */
export function VideoEmbed({
  embedUrl,
  thumbnail,
  title,
  ratio = "16/9",
  sizes = "(min-width: 1024px) 680px, 100vw",
  showLabel = false,
  className,
}: {
  embedUrl: string;
  thumbnail: string;
  title: string;
  /** Print `title` on the still frame, bottom left (the design's video label). */
  showLabel?: boolean;
  ratio?: string;
  sizes?: string;
  className?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const src = `${embedUrl}${embedUrl.includes("?") ? "&" : "?"}autoplay=1&rel=0`;

  if (playing) {
    return (
      <div className={clsx("relative w-full bg-black", className)} style={{ aspectRatio: ratio }}>
        <iframe
          src={src}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="absolute inset-0 size-full"
        />
      </div>
    );
  }

  return (
    <button type="button" onClick={() => setPlaying(true)} aria-label={`Play video: ${title}`} className={clsx("group block w-full text-left", className)}>
      <MediaFrame
        className="bg-black"
        style={{ aspectRatio: ratio }}
        overlay={
          <>
            <div className="absolute inset-0 bg-black/35 transition-colors duration-500 group-hover:bg-black/25" />
            <span className="absolute top-1/2 left-1/2 flex size-[72px] -translate-1/2 items-center justify-center lg:size-[88px]">
              <span aria-hidden className="absolute inset-0 animate-[ping_2.6s_cubic-bezier(0,0,0.2,1)_infinite] rounded-full bg-white/25" />
              <span className="relative flex size-full items-center justify-center rounded-full bg-white/92 transition-transform duration-500 ease-out-expo group-hover:scale-110">
                <svg width="22" height="28" viewBox="0 0 22 28" aria-hidden className="ml-1.5 scale-90 lg:scale-100">
                  <path d="M0 0V28L22 14Z" fill="#191818" />
                </svg>
              </span>
            </span>
            {showLabel && (
              <p className="absolute bottom-6 left-6 font-sans text-sm leading-5 tracking-[1px] text-white sm:bottom-8 sm:left-8">{title}</p>
            )}
          </>
        }
      >
        <Image src={thumbnail} alt="" fill sizes={sizes} className="object-cover transition-transform duration-[1.2s] ease-out-expo group-hover:scale-105" />
      </MediaFrame>
    </button>
  );
}
