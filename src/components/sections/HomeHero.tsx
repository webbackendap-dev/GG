"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Breakdown } from "@/lib/content";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";
import { Logomark } from "@/components/brand/Logo";
import { PhoneFrame } from "./PhoneFrame";
import { BreakdownDialog } from "./BreakdownDialog";

const WORDS = ["content.", "reels.", "podcasts.", "brands."];

/** Types and deletes each word in turn. Shows the first word only for reduced motion. */
function TypedWord() {
  const [text, setText] = useState(WORDS[0]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let word = 0;
    let len = WORDS[0].length;
    let deleting = true;
    let timer: ReturnType<typeof setTimeout>;
    const step = () => {
      if (deleting) {
        len--;
        if (len === 0) {
          deleting = false;
          word = (word + 1) % WORDS.length;
        }
      } else {
        len++;
      }
      setText(WORDS[word].slice(0, len) || "");
      let delay = deleting ? 45 : 95;
      if (!deleting && len === WORDS[word].length) {
        deleting = true;
        delay = 2200;
      }
      timer = setTimeout(step, delay);
    };
    timer = setTimeout(step, 3200); // after the CSS intro has settled
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <span className="sr-only">content.</span>
      {/* Caret sits outside the clipped gradient text and on its own layer:
          blinking inside background-clip:text forced costly full repaints. */}
      <span aria-hidden className="inline-block whitespace-nowrap [contain:layout_paint]">
        <span className="gold-text">{text}</span>
        <span className="caret" />
      </span>
    </>
  );
}

export function HomeHero({ breakdowns }: { breakdowns: Breakdown[] }) {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState<Breakdown | null>(null);
  const rows = [breakdowns.slice(0, 4), breakdowns.slice(4, 8)];
  // Intro timing (seconds) for the CSS intro classes in globals.css
  const d = (s: number) => ({ ["--d" as string]: `${s}s` });

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Rows drift in opposite directions while the wall scrolls past
      mm.add(MOTION.desktop, () => {
        gsap.to("[data-row='0']", {
          xPercent: -5,
          ease: "none",
          scrollTrigger: { trigger: "[data-wall]", start: "top bottom", end: "bottom top", scrub: 0.6 },
        });
        gsap.fromTo(
          "[data-row='1']",
          { xPercent: -5 },
          {
            xPercent: 2,
            ease: "none",
            scrollTrigger: { trigger: "[data-wall]", start: "top bottom", end: "bottom top", scrub: 0.6 },
          },
        );
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative overflow-hidden pt-[calc(var(--header-h)+3rem)] md:pt-[calc(var(--header-h)+4.5rem)]">
      {/* Warm light from below, like the brand cover slides */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[44rem] bg-[radial-gradient(60%_55%_at_50%_0%,rgb(219_170_51/0.16),transparent_70%)]"
      />

      <div className="relative mx-auto max-w-5xl px-5 text-center">
        <Logomark className="intro-mark mx-auto h-20 w-auto text-gold md:h-24" />

        {/* Lines are split by hand (not SplitText) so React can keep updating the typed word */}
        <h1 className="display mt-8 text-[clamp(1.65rem,0.9rem+4vw,4.4rem)]">
          <span className="split-mask block">
            <span className="intro-line block" style={d(0.15)}>
              The No. 1 inspirational place
            </span>
          </span>
          <span className="split-mask block">
            <span className="intro-line block" style={d(0.25)}>
              for Sharia&#8209;compliant
            </span>
          </span>
          {/* Own line, so typing never reflows the lines above */}
          <span className="split-mask block min-h-[1.1em]">
            <span className="intro-line block" style={d(0.35)}>
              <TypedWord />
            </span>
          </span>
        </h1>

        <p className="intro-fade lede mx-auto mt-6" style={d(0.6)}>
          We analyse viral halal content so Muslim brands can grow without compromise.
        </p>

        <div className="intro-fade mt-9 flex flex-wrap justify-center gap-3" style={d(0.7)}>
          <a href="#library" className="btn btn-gold">
            Browse the breakdowns
          </a>
          <Link href="/contact" className="btn btn-ghost">
            Book a strategy call
          </Link>
        </div>
      </div>

      <div id="library" data-wall className="relative mt-14 scroll-mt-24 pb-24 md:mt-16 md:pb-32">
        <h2 className="sr-only">Viral halal reels, broken down</h2>
        {rows.map((row, r) => (
          <div
            key={r}
            data-row={r}
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] md:mx-auto md:max-w-6xl md:justify-center md:gap-6 md:overflow-visible md:px-8 md:pb-6"
          >
            {row.map((item, i) => (
              <button
                key={item.slug}
                type="button"
                onClick={() => setActive(item)}
                className="group w-[46vw] max-w-[15rem] flex-none snap-center text-left md:w-auto md:flex-1"
              >
                {/* Name = this prefix + the card's visible text (WCAG 2.5.3 label in name) */}
                <span className="sr-only">Open breakdown: </span>
                {/* Intro animation on the inner span so the hover lift keeps its transition */}
                <span className="intro-phone block" style={d(0.8 + (r * 4 + i) * 0.06)}>
                  <span className="block transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:-translate-y-2">
                    <PhoneFrame
                      item={item}
                      sizes="transition-shadow duration-500 group-hover:ring-gold group-hover:shadow-[0_30px_60px_-30px_rgb(219_170_51/0.5)]"
                    />
                    <span className="mt-3 block px-1 text-sm text-mist transition-colors group-hover:text-gold">
                      {item.title}
                    </span>
                  </span>
                </span>
              </button>
            ))}
          </div>
        ))}
      </div>

      <BreakdownDialog item={active} onClose={() => setActive(null)} />
    </section>
  );
}
