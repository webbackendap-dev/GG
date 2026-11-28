"use client";

import { useRef } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";

const fmt = (n: number) =>
  new Intl.NumberFormat("en", { notation: n >= 100_000 ? "compact" : "standard", maximumFractionDigits: 1 }).format(n);

/** Counts from `from` to `to` once when scrolled into view. Server-rendered with the final value. */
export function CountUp({ from = 0, to, className = "" }: { from?: number; to: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.ok, () => {
        const el = ref.current!;
        const state = { v: from };
        el.textContent = fmt(from);
        gsap.to(state, {
          v: to,
          duration: 1.8,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
          onUpdate: () => {
            el.textContent = fmt(Math.round(state.v));
          },
          onComplete: () => {
            el.textContent = fmt(to);
          },
        });
        return () => {
          el.textContent = fmt(to);
        };
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {fmt(to)}
    </span>
  );
}
