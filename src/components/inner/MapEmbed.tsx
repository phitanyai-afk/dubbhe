"use client";

import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { readConsent } from "@/components/layout/CookieConsent";

const subscribe = (cb: () => void) => {
  window.addEventListener("dm:cookie-consent", cb);
  return () => window.removeEventListener("dm:cookie-consent", cb);
};

/**
 * Click-to-load Google map. Nothing from Google loads (and no cookies are
 * set) until the visitor asks for the map or has allowed embedded content.
 */
export function MapEmbed({ embedUrl, mapUrl, label }: { embedUrl: string; mapUrl: string; label: string }) {
  const [clicked, setLoad] = useState(false);
  const consented = useSyncExternalStore(subscribe, () => readConsent()?.embeds ?? false, () => false);
  const load = clicked || consented;

  return (
    <section aria-label="Map" className="relative h-[360px] bg-[#dfe6ec] md:h-[480px]">
      {load ? (
        <iframe
          title="Dubhe Merak office on Google Maps"
          src={embedUrl}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="size-full border-0 grayscale-[35%]"
        />
      ) : (
        <div
          className="flex size-full flex-col items-center justify-center gap-4 px-6 text-center"
          style={{
            backgroundImage:
              "linear-gradient(rgba(0,0,0,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.04) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        >
          <Image src="/images/icons/icon-pin.svg" alt="" width={48} height={48} />
          <p className="max-w-[560px] font-display text-xl leading-7">{label}</p>
          <p className="max-w-[420px] font-sans text-sm leading-5 text-black/60">Loading the map lets Google set cookies on your device.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setLoad(true)}
              className="rounded-3xl bg-black px-5 py-3 font-sans text-base leading-6 font-bold text-white transition-colors hover:bg-ink/85"
            >
              Load map
            </button>
            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-3xl border border-black/20 px-5 py-3 font-sans text-base leading-6 font-bold transition-colors hover:border-ink"
            >
              View on Google Maps
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
