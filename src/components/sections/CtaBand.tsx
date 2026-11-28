import Link from "next/link";
import { Logomark } from "@/components/brand/Logo";
import { RevealHeading } from "@/components/motion/RevealHeading";

/** Full-bleed brand-gradient band, modelled on the section slides of the brand kit. */
export function CtaBand({
  title = "Helping Muslim entrepreneurs create Sharia-compliant content that drives leads.",
  hadith = true,
}: {
  title?: string;
  hadith?: boolean;
}) {
  return (
    <section className="relative overflow-hidden bg-[linear-gradient(120deg,#e2b443_0%,#d29f38_45%,#c58c3d_80%,#a9652a_120%)] text-ink">
      <Logomark className="pointer-events-none absolute -right-8 top-1/2 h-[140%] w-auto -translate-y-1/2 text-parchment/20" />
      <div className="relative mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
        <RevealHeading className="display max-w-5xl text-[clamp(1.9rem,1.1rem+2.6vw,3.4rem)]">{title}</RevealHeading>
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Link href="/contact" className="btn bg-ink text-parchment hover:bg-char">
            Book a strategy call
          </Link>
          <Link href="/services" className="btn shadow-[inset_0_0_0_1px_rgb(22_22_22/0.45)] hover:shadow-[inset_0_0_0_1px_#161616]">
            See how we work
          </Link>
        </div>
        {hadith ? (
          <figure className="mt-16 max-w-xl border-l-2 border-ink/40 pl-5">
            <blockquote className="font-[family-name:var(--font-display)] text-xl md:text-2xl">
              &ldquo;Indeed, Allah has prescribed excellence in all things.&rdquo;
            </blockquote>
            <figcaption className="mt-2 text-sm text-ink/75">Sahih Muslim</figcaption>
          </figure>
        ) : null}
      </div>
    </section>
  );
}
