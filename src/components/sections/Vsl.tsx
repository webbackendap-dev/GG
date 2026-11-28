"use client";

import { useState } from "react";
import { site } from "@/lib/site";
import { Logomark } from "@/components/brand/Logo";

/** Video sales letter. Loads YouTube only after a click (privacy-enhanced domain). */
export function Vsl() {
  const [playing, setPlaying] = useState(false);
  const id = site.vslYoutubeId;

  return (
    <div className="relative aspect-video overflow-hidden rounded-3xl bg-[radial-gradient(80%_90%_at_50%_100%,#4a2e10_0%,#201c17_55%,#161616_100%)] ring-1 ring-gold/25">
      {playing && id ? (
        <iframe
          className="absolute inset-0 size-full"
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title="How Alayah Production builds Muslim brands"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <>
          <Logomark className="absolute left-1/2 top-1/2 h-[120%] w-auto -translate-x-1/2 -translate-y-1/2 text-gold/[0.06]" />
          <div className="absolute inset-0 grid place-items-center">
            {id ? (
              <button
                type="button"
                onClick={() => setPlaying(true)}
                className="group grid place-items-center gap-4 text-parchment"
              >
                <span className="grid size-20 place-items-center rounded-full bg-gold text-ink transition-transform duration-500 group-hover:scale-110 md:size-24">
                  <svg width="26" height="30" viewBox="0 0 26 30" aria-hidden>
                    <path d="M2 2l22 13L2 28z" fill="currentColor" />
                  </svg>
                </span>
                <span className="text-sm">Watch how we work</span>
              </button>
            ) : (
              <p className="px-6 text-center">
                <span className="block font-[family-name:var(--font-display)] text-2xl md:text-3xl">
                  How we build Muslim brands
                </span>
                <span className="mt-2 block text-sm text-mist">Video coming soon</span>
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
