"use client";

import { useRef, type ReactNode } from "react";
import { gsap, MOTION, ScrollTrigger, useGSAP } from "@/lib/gsap";

/**
 * Seamless loop. Content is rendered twice; the track moves by half its width.
 * `reverse` runs it left-to-right. Scrolling speeds it up briefly. Reduced motion shows a static, wrapping row.
 */
export function Marquee({
  children,
  speed = 40,
  label,
  reverse = false,
}: {
  children: ReactNode;
  speed?: number;
  label: string;
  reverse?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.ok, () => {
        const track = root.current!.querySelector<HTMLElement>("[data-track]")!;
        const loop = gsap.fromTo(track, { xPercent: reverse ? -50 : 0 }, {
          xPercent: reverse ? 0 : -50,
          ease: "none",
          duration: track.scrollWidth / 2 / speed,
          repeat: -1,
        });
        const st = ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate(self) {
            const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 400, 4);
            gsap.to(loop, { timeScale: boost, duration: 0.2, overwrite: true });
            gsap.to(loop, { timeScale: 1, duration: 1.2, delay: 0.2, ease: "power2.out" });
          },
        });
        return () => st.kill();
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [reverse, speed] },
  );

  return (
    <div ref={root} className="overflow-hidden motion-reduce:overflow-visible" role="region" aria-label={label}>
      <div data-track className="flex w-max motion-reduce:w-auto motion-reduce:flex-wrap motion-reduce:justify-center">
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center motion-reduce:hidden" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}
