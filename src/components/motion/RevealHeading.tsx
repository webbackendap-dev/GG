"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, MOTION, SplitText, useGSAP } from "@/lib/gsap";

/** Heading whose lines rise out of a mask the first time it scrolls into view. */
export function RevealHeading({
  as: Tag = "h2",
  className = "h2",
  children,
  id,
}: {
  as?: ElementType;
  className?: string;
  children: ReactNode;
  id?: string;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  // Page titles are usually the LCP element: reveal them with CSS at first
  // paint rather than waiting for hydration.
  const isTitle = Tag === "h1";

  useGSAP(
    () => {
      if (isTitle) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION.ok, () => {
        const el = ref.current;
        if (!el) return;
        const split = SplitText.create(el, {
          type: "lines",
          mask: "lines",
          linesClass: "split-line",
          autoSplit: true,
          onSplit(self) {
            return gsap.from(self.lines, {
              yPercent: 110,
              duration: 1.1,
              ease: "expo.out",
              stagger: 0.09,
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            });
          },
        });
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} className={className} id={id}>
      {isTitle ? (
        <span className="split-mask block">
          <span className="intro-line block">{children}</span>
        </span>
      ) : (
        children
      )}
    </Tag>
  );
}
