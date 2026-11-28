import type { Metadata } from "next";
import { pageMeta } from "@/lib/og";
import { Logomark, Logotype } from "@/components/brand/Logo";
import { CtaBand } from "@/components/sections/CtaBand";
import { RevealHeading } from "@/components/motion/RevealHeading";

export const metadata: Metadata = {
  title: "About",
  description: "Why Alayah Production exists, and why Sharia-compliant content matters.",
  ...pageMeta({ path: "/about", image: "about", alt: "Why Alayah exists | Alayah Production" }),
};

const commitments = [
  {
    title: "No musical instruments",
    body: "We build rhythm with voice, nasheed vocals, sound design and pacing instead. Your videos still feel alive.",
  },
  {
    title: "No inappropriate visuals",
    body: "Every stock clip, B-roll shot and thumbnail is checked before it reaches you, not after someone comments.",
  },
  {
    title: "Modest representation",
    body: "No female representation where it contradicts Islamic guidelines. We plan visuals around this from the start.",
  },
];

// TODO: add the rest of the team with photos (or initials) and roles
const team = [{ name: "Ghulam Ghaus", role: "Director", initials: "GG" }];

export default function AboutPage() {
  return (
    <>
      <section className="mx-auto max-w-4xl px-5 pt-[calc(var(--header-h)+3.5rem)] text-center md:px-8 md:pt-[calc(var(--header-h)+5rem)]">
        <RevealHeading as="h1" className="display text-[clamp(2.4rem,1.2rem+4.4vw,5rem)]">
          Why Alayah exists
        </RevealHeading>
      </section>

      {/* Founder's letter, set on the brand letterhead */}
      <section className="mx-auto max-w-4xl px-5 pb-24 pt-12 md:px-8 md:pb-32 md:pt-16" aria-label="A letter from the founder">
        <article className="band-light relative overflow-hidden rounded-[2rem] shadow-[0_40px_80px_-40px_rgb(0_0_0/0.8)]">
          <Logomark className="pointer-events-none absolute left-1/2 top-1/2 h-[80%] w-auto -translate-x-1/2 -translate-y-1/2 text-amber/[0.07]" />
          <header className="relative flex items-center gap-6 px-7 pt-8 md:px-14 md:pt-12">
            <span className="flex flex-none items-center gap-2 text-amber">
              <Logomark className="h-12 w-auto" />
              <Logotype className="w-24" />
            </span>
            <span className="h-0.5 flex-1 bg-amber" aria-hidden />
          </header>

          <div className="relative space-y-5 px-7 py-10 font-[family-name:var(--font-sans)] text-[1.08rem] leading-[1.8] text-ink/90 md:px-14 md:py-14">
            <p>
              I was not always on this side of the screen. I have seen what mainstream media looks like from the
              inside. I have seen the darkness it carries, the values it promotes, and the slow damage it does to the
              people who consume it every single day.
            </p>
            <p>
              The moment that changed everything for me was when I realised that this is not just a matter of
              disobeying Allah. It is a matter of a society that is genuinely hurting itself. That was the moment I
              knew a shift had to happen. Not someday. Now.
            </p>
            <p>
              Alayah Production exists because Muslim entrepreneurs deserve a production house that is built on the
              right foundation: one that creates content which grows your business, represents your values, and adds
              something good to a world that desperately needs it.
            </p>
            <p className="font-[family-name:var(--font-display)] text-xl text-umber md:text-2xl">
              This is not just content creation. This is our response.
            </p>
            <p className="pt-4 text-[0.95rem] text-ink/70">Ghulam Ghaus, Director</p>
          </div>
          <div className="h-3 bg-amber" aria-hidden />
        </article>
      </section>

      {/* Why Sharia-compliant matters */}
      <section className="bg-char" aria-labelledby="why-title">
        <div className="mx-auto max-w-6xl px-5 py-24 md:px-8 md:py-32">
          <div className="grid gap-6 md:grid-cols-2 md:items-end">
            <RevealHeading id="why-title">Why Sharia-compliant matters</RevealHeading>
            <p className="lede">
              Growth that costs you your values isn&apos;t growth. These are the lines we hold on every project, so
              you never have to police your own editor.
            </p>
          </div>
          <ul className="mt-14 grid gap-10 md:grid-cols-3">
            {commitments.map((c) => (
              <li key={c.title} className="border-t border-gold/40 pt-6">
                <span className="diamonds text-[0.8rem] text-gold" aria-hidden />
                <h3 className="h3 mt-4">{c.title}</h3>
                <p className="mt-3 text-mist">{c.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Team */}
      <section className="mx-auto max-w-6xl px-5 py-24 md:px-8 md:py-32" aria-labelledby="team-title">
        <RevealHeading id="team-title">The team</RevealHeading>
        <p className="lede mt-4">
          A small team of editors, scriptwriters and designers who share one standard: excellence, within limits.
        </p>
        <ul className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((m) => (
            <li key={m.name}>
              <div className="grid aspect-[4/5] place-items-center rounded-3xl bg-[linear-gradient(160deg,#2e2b27,#1b1916)] ring-1 ring-gold/20">
                <span className="font-[family-name:var(--font-display)] text-6xl text-gold/80">{m.initials}</span>
              </div>
              <h3 className="h3 mt-4">{m.name}</h3>
              <p className="text-mist">{m.role}</p>
            </li>
          ))}
        </ul>
      </section>

      <CtaBand />
    </>
  );
}
