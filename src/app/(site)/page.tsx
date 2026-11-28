import type { Metadata } from "next";
import { pageMeta } from "@/lib/og";
import { getBreakdowns } from "@/lib/data";
import { HomeHero } from "@/components/sections/HomeHero";
import { SpecSheet } from "@/components/sections/SpecSheet";
import { CtaBand } from "@/components/sections/CtaBand";
import { RevealHeading } from "@/components/motion/RevealHeading";

export const metadata: Metadata = {
  ...pageMeta({ path: "/", image: "home", alt: "Content that converts: Sharia-compliant video editing by Alayah Production" }),
};

export default async function Home() {
  const breakdowns = await getBreakdowns();
  const featured = breakdowns.find((b) => b.featured) ?? breakdowns[0];

  return (
    <>
      <HomeHero breakdowns={breakdowns} />

      <section className="mx-auto max-w-6xl px-5 pb-24 md:px-8 md:pb-32" aria-labelledby="featured-title">
        <div className="grid gap-6 md:grid-cols-[1fr_1fr] md:items-end">
          <RevealHeading id="featured-title">Every reel, taken apart</RevealHeading>
          <p className="lede">
            Each breakdown starts with the numbers, then explains them: the hook, the script, the emotion, the
            visuals, and what a Muslim brand can take from it.
          </p>
        </div>
        {featured ? (
          <div className="mt-12">
            <SpecSheet item={featured} />
          </div>
        ) : null}
      </section>

      <CtaBand />
    </>
  );
}
