"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { Breakdown } from "@/lib/content";
import { gsap } from "@/lib/gsap";
import { PhoneFrame } from "./PhoneFrame";

const blocks: { key: keyof Breakdown["analysis"]; label: string }[] = [
  { key: "hook", label: "Hook breakdown" },
  { key: "whyViral", label: "Why it went viral" },
  { key: "script", label: "Script structure" },
  { key: "emotions", label: "Emotional triggers" },
  { key: "visuals", label: "Visual breakdown" },
  { key: "lessons", label: "Lessons for Muslim brands" },
];

/** The pop-up from the layout board: the reel on the left, six analysis blocks on the right. */
export function BreakdownDialog({ item, onClose }: { item: Breakdown | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (item && !d.open) {
      d.showModal();
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.fromTo(
          panelRef.current,
          { y: 48, opacity: 0, scale: 0.97 },
          { y: 0, opacity: 1, scale: 1, duration: 0.7, ease: "expo.out" },
        );
        gsap.fromTo(
          panelRef.current!.querySelectorAll("[data-block]"),
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, ease: "power3.out", stagger: 0.05, delay: 0.15 },
        );
      }
    }
    if (!item && d.open) d.close();
  }, [item]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      data-lenis-prevent
      aria-labelledby="breakdown-title"
      className="m-auto max-h-[92dvh] w-[min(64rem,94vw)] overflow-y-auto rounded-3xl bg-transparent p-0 text-parchment"
    >
      {item ? (
        <div ref={panelRef} className="relative rounded-3xl bg-char ring-1 ring-gold/25">
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 z-10 grid size-11 place-items-center rounded-full bg-ink/70 text-parchment ring-1 ring-parchment/15 hover:text-gold"
            aria-label="Close breakdown"
          >
            <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden>
              <path d="M1 1l16 16M17 1L1 17" stroke="currentColor" strokeWidth="1.8" />
            </svg>
          </button>

          <div className="grid gap-8 p-5 sm:p-8 md:grid-cols-[minmax(0,15rem)_1fr] md:gap-10">
            <div className="mx-auto w-32 sm:w-44 md:w-full">
              <PhoneFrame item={item} />
            </div>

            <div>
              <p className="text-sm text-mist">
                {item.niche}, {item.platform}, {item.published}
              </p>
              <h2 id="breakdown-title" className="h2 mt-2 pr-12">
                {item.title}
              </h2>

              <dl className="mt-6 grid grid-cols-3 gap-px overflow-hidden rounded-xl bg-parchment/10 text-center">
                {[
                  ["Views", item.views],
                  ["Retention", `${item.retention}%`],
                  ["Shares", item.shares],
                ].map(([k, v]) => (
                  <div key={k} className="bg-ink/60 px-2 py-4">
                    <dt className="text-xs text-mist">{k}</dt>
                    <dd className="mt-1 font-[family-name:var(--font-display)] text-2xl text-gold">{v}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
                {blocks.map((b) => (
                  <section key={b.key} data-block>
                    <h3 className="h3 text-gold">{b.label}</h3>
                    <ul className="mt-2 space-y-1.5 text-[0.95rem] text-parchment/85">
                      {item.analysis[b.key].map((line) => (
                        <li key={line} className="flex gap-2.5">
                          <span className="diamonds mt-[0.45em] text-[0.7rem] text-amber" aria-hidden />
                          {line}
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-4 border-t border-parchment/10 pt-6">
                <p className="font-[family-name:var(--font-display)] text-lg">Want content like this?</p>
                <Link href="/contact" className="btn btn-gold" onClick={onClose}>
                  Book a strategy call
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
