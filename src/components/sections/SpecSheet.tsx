"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import type { Breakdown } from "@/lib/content";
import { gsap } from "@/lib/gsap";
import { PhoneFrame } from "./PhoneFrame";

const tabs: { key: keyof Breakdown["analysis"]; label: string }[] = [
  { key: "hook", label: "Hook" },
  { key: "whyViral", label: "Why it went viral" },
  { key: "script", label: "Script" },
  { key: "emotions", label: "Emotions" },
  { key: "visuals", label: "Visuals" },
  { key: "lessons", label: "Lessons" },
];

/**
 * A reel's "spec sheet", laid out like a phone spec page: title bar, device on
 * the left, specs in the middle, headline numbers on the right, tabs below.
 */
export function SpecSheet({ item }: { item: Breakdown }) {
  const [tab, setTab] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();

  const select = (i: number) => {
    setTab(i);
    if (panelRef.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.fromTo(panelRef.current, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" });
    }
  };

  const onKey = (e: KeyboardEvent) => {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (tab + dir + tabs.length) % tabs.length;
    select(next);
    tabRefs.current[next]?.focus();
  };

  const specs = [
    ["Published", item.published],
    ["Length", item.length],
    ["Platform", item.platform],
    ["Niche", item.niche],
  ];

  return (
    <article className="overflow-hidden rounded-3xl bg-char ring-1 ring-gold/20">
      <header className="flex flex-wrap items-baseline justify-between gap-2 bg-[linear-gradient(90deg,#3a2a14,#252525)] px-6 py-4 md:px-8">
        <h3 className="font-[family-name:var(--font-display)] text-2xl md:text-3xl">{item.title}</h3>
        <p className="text-sm text-mist">{item.niche}</p>
      </header>

      <div className="grid gap-8 p-6 sm:grid-cols-[10rem_1fr] lg:grid-cols-[11rem_1fr_auto] md:gap-10 md:p-8">
        <div className="mx-auto w-36 md:w-full">
          <PhoneFrame item={item} />
        </div>

        <dl className="grid content-start gap-y-4 text-[0.95rem]">
          {specs.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[7rem_1fr] gap-4 border-b border-parchment/10 pb-3">
              <dt className="text-mist">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
          <div className="grid grid-cols-[7rem_1fr] gap-4">
            <dt className="text-mist">Hook</dt>
            <dd>&ldquo;{item.hook}&rdquo;</dd>
          </div>
        </dl>

        <dl className="grid grid-cols-3 gap-px self-start overflow-hidden rounded-2xl bg-parchment/10 sm:col-span-2 lg:col-span-1 lg:w-[17rem] lg:grid-cols-1">
          {[
            ["Views", item.views],
            ["Watched to the end", `${item.retention}%`],
            ["Shares", item.shares],
          ].map(([k, v]) => (
            <div key={k} className="flex flex-col-reverse bg-ink/70 px-4 py-4 md:py-5">
              <dt className="mt-1 text-xs text-mist md:text-sm">{k}</dt>
              <dd className="font-[family-name:var(--font-display)] text-2xl text-gold md:text-4xl">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div
        role="tablist"
        aria-label="Breakdown sections"
        onKeyDown={onKey}
        className="flex overflow-x-auto border-t border-gold/15 bg-ink/40 [scrollbar-width:none]"
      >
        {tabs.map((t, i) => (
          <button
            key={t.key}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            role="tab"
            type="button"
            id={`${id}-tab-${i}`}
            aria-selected={tab === i}
            aria-controls={`${id}-panel`}
            tabIndex={tab === i ? 0 : -1}
            onClick={() => select(i)}
            className={`relative flex-1 whitespace-nowrap px-5 py-4 text-sm transition-colors ${
              tab === i ? "text-gold" : "text-parchment/70 hover:text-parchment"
            }`}
          >
            {t.label}
            {tab === i ? <span className="absolute inset-x-4 bottom-0 h-0.5 bg-gold" aria-hidden /> : null}
          </button>
        ))}
      </div>

      <div
        ref={panelRef}
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-tab-${tab}`}
        className="px-6 py-6 md:px-8"
      >
        <ul className="grid gap-3 text-parchment/90 sm:grid-cols-2">
          {item.analysis[tabs[tab].key].map((line) => (
            <li key={line} className="flex gap-3">
              <span className="diamonds mt-[0.45em] text-[0.7rem] text-amber" aria-hidden />
              {line}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
