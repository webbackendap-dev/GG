import type { Metadata } from "next";
import { pageMeta } from "@/lib/og";
import { getResources } from "@/lib/data";
import { ResourceForm } from "@/components/sections/ResourceForm";
import { RevealHeading } from "@/components/motion/RevealHeading";

export const metadata: Metadata = {
  title: "Free resources",
  description: "Halal Beats: four free packs of instrument-free audio for Muslim creators and brands.",
  ...pageMeta({ path: "/resources", image: "resources", alt: "Halal Beats: free instrument-free audio packs from Alayah Production" }),
};

// Deterministic bar heights so the waveform is identical on server and client
const bars = (seed: number) =>
  Array.from({ length: 36 }, (_, i) => 18 + Math.round(Math.abs(Math.sin(i * 0.9 + seed) * Math.cos(i * 0.31 + seed * 2)) * 70));

export default async function ResourcesPage() {
  const resources = await getResources();

  return (
    <>
      <section className="mx-auto max-w-4xl px-5 pt-[calc(var(--header-h)+3.5rem)] text-center md:px-8 md:pt-[calc(var(--header-h)+5rem)]">
        <RevealHeading as="h1" className="display text-[clamp(2.4rem,1.2rem+4.4vw,5rem)]">
          Halal Beats
        </RevealHeading>
        <p className="lede mx-auto mt-6">
          Four free packs of audio built without musical instruments: vocals, textures and rhythm for your reels,
          reminders and documentaries.
        </p>
      </section>

      <section className="mx-auto max-w-5xl px-5 py-16 md:px-8 md:py-20" aria-label="Packs">
        <ul className="grid gap-5 md:grid-cols-2">
          {resources.map((r, i) => (
            <li key={r.title} className="rounded-3xl bg-char p-7 ring-1 ring-gold/15 md:p-8">
              <div className="flex h-16 items-end gap-[3px]" aria-hidden>
                {bars(i + 1).map((h, j) => (
                  <span key={j} className="w-full rounded-full bg-gold/70" style={{ height: `${h}%` }} />
                ))}
              </div>
              <h2 className="mt-6 font-[family-name:var(--font-display)] text-2xl">{r.title}</h2>
              <p className="mt-1 text-sm text-gold">{r.mood}</p>
              <p className="mt-3 text-mist">{r.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="band-light" aria-labelledby="get-title">
        <div className="mx-auto max-w-4xl px-5 py-20 text-center md:px-8 md:py-24">
          <h2 id="get-title" className="h2">
            Get all four packs
          </h2>
          <div className="mt-8">
            <ResourceForm />
          </div>
          <p className="mt-6 text-sm text-ink/60">One email with the links. No spam, and you can unsubscribe any time.</p>
        </div>
      </section>
    </>
  );
}
