import type { Breakdown } from "@/lib/content";
import { Logomark } from "@/components/brand/Logo";

const posters: Record<Breakdown["poster"], string> = {
  0: "bg-[radial-gradient(120%_70%_at_50%_100%,#5a3612_0%,#1d1915_60%,#161616_100%)] text-parchment",
  1: "bg-[linear-gradient(160deg,#2b2620_0%,#3d2410_55%,#964e1b_130%)] text-parchment",
  2: "bg-[linear-gradient(170deg,#fff8f3_0%,#f5e7cb_100%)] text-ink",
  3: "bg-[linear-gradient(150deg,#dbaa33_0%,#c58c3d_50%,#964e1b_100%)] text-ink",
};

/** A 9:16 reel frame. The hook caption is set the way creators caption reels. */
export function PhoneFrame({ item, sizes = "" }: { item: Breakdown; sizes?: string }) {
  const light = item.poster >= 2;
  return (
    <div
      className={`relative aspect-[9/19] w-full overflow-hidden rounded-[1.75rem] p-[5px] ring-1 ${
        light ? "ring-gold/40" : "ring-parchment/15"
      } bg-[#0d0c0b] ${sizes}`}
    >
      <div className={`relative flex h-full flex-col overflow-hidden rounded-[1.45rem] ${posters[item.poster]}`}>
        {item.video ? (
          <video
            className="absolute inset-0 size-full object-cover"
            src={item.video}
            muted
            playsInline
            loop
            autoPlay
            preload="none"
            aria-hidden
          />
        ) : (
          <Logomark
            className={`absolute -bottom-6 left-1/2 h-[70%] w-auto -translate-x-1/2 ${
              light ? "text-ink/[0.06]" : "text-gold/[0.09]"
            }`}
          />
        )}

        {/* Notch */}
        <span className="relative mx-auto mt-2 block h-[5px] w-10 rounded-full bg-black/60" aria-hidden />

        <div className="relative flex items-center justify-between px-3.5 pt-3 text-[0.62rem] font-medium opacity-80">
          <span>{item.platform}</span>
          <span>{item.length}</span>
        </div>

        <p className="relative mt-auto mb-auto px-4 text-center text-[clamp(0.95rem,0.7rem+0.6vw,1.2rem)] font-bold leading-snug tracking-[-0.01em] [text-wrap:balance]">
          <span
            className={`box-decoration-clone px-1.5 py-0.5 leading-[1.7] ${
              light ? "bg-ink text-parchment" : "bg-parchment text-ink"
            }`}
          >
            {item.hook}
          </span>
        </p>

        <div className="relative flex items-end justify-between px-3.5 pb-4 text-[0.7rem]">
          <span className="font-semibold">{item.views} views</span>
          <span className="opacity-75">{item.niche}</span>
        </div>
      </div>
    </div>
  );
}
