import type { Metadata } from "next";
import { pageMeta } from "@/lib/og";
import { fit } from "@/lib/content";
import { getClients, getFaqs, getProcess, getResults, getServices } from "@/lib/data";
import { Vsl } from "@/components/sections/Vsl";
import { JsonLd } from "@/components/seo/JsonLd";
import { site } from "@/lib/site";
import { CtaBand } from "@/components/sections/CtaBand";
import { RevealHeading } from "@/components/motion/RevealHeading";
import { Marquee } from "@/components/motion/Marquee";
import { CountUp } from "@/components/motion/CountUp";

export const metadata: Metadata = {
  title: "Services",
  description:
    "YouTube long-form editing, reels and Shorts, and thumbnails for Muslim brands. Every frame checked against Islamic guidelines.",
  ...pageMeta({ path: "/services", image: "services", alt: "Great Muslim brands are not born. They're built here. Alayah Production services" }),
};

export default async function ServicesPage() {
  const [clients, results, services, process, faqs] = await Promise.all([
    getClients(),
    getResults(),
    getServices(),
    getProcess(),
    getFaqs(),
  ]);

  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            ...services.map((s) => ({
              "@type": "Service",
              name: s.name,
              description: s.summary,
              provider: { "@id": `${site.url}/#org` },
              areaServed: "Worldwide",
            })),
            {
              "@type": "FAQPage",
              mainEntity: faqs.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
          ],
        }}
      />
      {/* Hero + VSL */}
      <section className="mx-auto max-w-6xl px-5 pt-[calc(var(--header-h)+3.5rem)] md:px-8 md:pt-[calc(var(--header-h)+5rem)]">
        <div className="text-center">
          <RevealHeading as="h1" className="display text-[clamp(2.2rem,1.2rem+4.2vw,4.75rem)]">
            Great Muslim brands are not born. They&apos;re built here.
          </RevealHeading>
          <p className="lede mx-auto mt-6">
            Editing, packaging and strategy for creators and businesses who want to grow without compromising their
            deen.
          </p>
        </div>
        <div className="mt-12 md:mt-16">
          <Vsl />
        </div>
      </section>

      {/* Fit */}
      <section className="band-light mt-24 md:mt-32" aria-labelledby="fit-title">
        <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">
          <RevealHeading id="fit-title" className="h2 max-w-2xl">
            Is this right for you?
          </RevealHeading>
          <div className="mt-12 grid gap-12 md:grid-cols-2 md:gap-16">
            <div>
              <h3 className="h3 text-umber">You&apos;re in the right place if</h3>
              <ul className="mt-6 space-y-4 text-lg">
                {fit.yes.map((l) => (
                  <li key={l} className="flex gap-4 border-b border-ink/10 pb-4">
                    <span className="diamonds mt-[0.5em] text-[0.8rem] text-umber" aria-hidden />
                    {l}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="h3 text-ink/60">This is not for you if</h3>
              <ul className="mt-6 space-y-4 text-lg text-ink/70">
                {fit.no.map((l) => (
                  <li key={l} className="flex gap-4 border-b border-ink/10 pb-4">
                    <span className="mt-[0.15em] text-ink/40" aria-hidden>
                      ✕
                    </span>
                    {l}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Clients */}
      <section className="py-20 md:py-24" aria-labelledby="clients-title">
        <h2 id="clients-title" className="h2 px-5 text-center">
          Our clients
        </h2>
        <div className="mt-12 border-t border-parchment/10 py-8">
          <Marquee label="Client list" speed={45}>
            {clients.map((c) => (
              <span
                key={c}
                className="flex items-center gap-10 px-5 font-[family-name:var(--font-display)] text-2xl text-parchment/70 md:text-3xl"
              >
                {c}
                <span className="diamonds text-[0.6rem] text-gold" aria-hidden />
              </span>
            ))}
          </Marquee>
        </div>
        <div className="bg-char py-5">
          <Marquee label="More clients" speed={30} reverse>
            {[...clients].reverse().map((c) => (
              <span key={c} className="px-7 text-base font-semibold text-parchment/55 md:text-lg">
                {c}
              </span>
            ))}
          </Marquee>
        </div>
      </section>

      {/* Results */}
      <section className="mx-auto max-w-6xl px-5 pb-24 md:px-8 md:pb-32" aria-labelledby="results-title">
        <RevealHeading id="results-title" className="h2 max-w-3xl">
          They made the decision. Look what happened.
        </RevealHeading>
        <ul className="mt-12 grid gap-px overflow-hidden rounded-3xl bg-gold/20 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((r) => (
            <li key={r.client} className="bg-ink p-7 md:p-8">
              <p className="text-sm text-mist">{r.client}</p>
              <p className="mt-4 font-[family-name:var(--font-display)] text-5xl text-gold">
                <CountUp from={r.from} to={r.to} />
              </p>
              <p className="mt-2 text-parchment/85">
                {r.metric} {r.period}
              </p>
              <p className="mt-1 text-sm text-mist">up from {new Intl.NumberFormat("en").format(r.from)}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* What we make */}
      <section className="mx-auto max-w-6xl px-5 py-24 md:px-8 md:py-32" aria-labelledby="make-title">
        <RevealHeading id="make-title">What we make</RevealHeading>
        <ul className="mt-12 border-t border-gold/20">
          {services.map((s) => (
            <li
              key={s.name}
              className="grid gap-3 border-b border-gold/20 py-8 md:grid-cols-[1fr_1.4fr_auto] md:items-baseline md:gap-10"
            >
              <h3 className="font-[family-name:var(--font-display)] text-2xl md:text-3xl">{s.name}</h3>
              <p className="text-mist">{s.summary}</p>
              <p className="whitespace-nowrap text-gold">{s.price}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Process */}
      <section className="bg-char" aria-labelledby="process-title">
        <div className="mx-auto max-w-6xl px-5 py-24 md:px-8 md:py-28">
          <RevealHeading id="process-title">From footage to finished video</RevealHeading>
          <ol className="mt-14 grid gap-10 md:grid-cols-4 md:gap-8">
            {process.map((step, i) => (
              <li key={step.title} className="relative border-t border-gold/40 pt-6">
                <span className="font-[family-name:var(--font-display)] text-4xl text-gold/80">{i + 1}</span>
                <h3 className="h3 mt-3">{step.title}</h3>
                <p className="mt-2 text-[0.95rem] text-mist">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-5 pb-24 md:px-8 md:pb-32" aria-labelledby="faq-title">
        <RevealHeading id="faq-title">Questions, answered</RevealHeading>
        <div className="mt-10 divide-y divide-parchment/10 border-y border-parchment/10">
          {faqs.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg [&::-webkit-details-marker]:hidden">
                {f.q}
                <span
                  className="grid size-8 flex-none place-items-center rounded-full ring-1 ring-gold/40 text-gold transition-transform duration-300 group-open:rotate-45"
                  aria-hidden
                >
                  +
                </span>
              </summary>
              <p className="mt-3 max-w-2xl text-mist">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <CtaBand title="Ready to build a brand that grows and stays true to its values?" hadith={false} />
    </>
  );
}
