import type { Metadata } from "next";
import { pageMeta } from "@/lib/og";
import { site } from "@/lib/site";
import { ContactForm } from "@/components/sections/ContactForm";
import { RevealHeading } from "@/components/motion/RevealHeading";

export const metadata: Metadata = {
  title: "Contact",
  description: "Book a strategy call with Alayah Production, or send us your project details.",
  ...pageMeta({ path: "/contact", image: "contact", alt: "Book a strategy call with Alayah Production" }),
};

const channels = [
  {
    label: "Email",
    value: site.email,
    href: `mailto:${site.email}`,
    icon: "M3 6h18v12H3z M3 6l9 7 9-7",
  },
  {
    label: "Phone and WhatsApp",
    value: site.phoneDisplay,
    href: `https://wa.me/${site.whatsapp}`,
    icon: "M5 3h4l2 5-2.5 1.5a11 11 0 005 5L15 12l5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2",
  },
  {
    label: "LinkedIn",
    value: "Connect with us",
    href: site.linkedin,
    icon: "M4 9h4v11H4z M6 4a2 2 0 110 4 2 2 0 010-4 M10 9h4v1.6A4 4 0 0120 13v7h-4v-6a2 2 0 00-4 0v6h-2z",
  },
];

export default function ContactPage() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[40rem] bg-[radial-gradient(55%_50%_at_50%_0%,rgb(197_140_61/0.18),transparent_70%)]"
      />
      <div className="relative mx-auto max-w-6xl px-5 pb-24 pt-[calc(var(--header-h)+3.5rem)] md:px-8 md:pb-32 md:pt-[calc(var(--header-h)+5rem)]">
        <div className="text-center">
          <RevealHeading as="h1" className="display text-[clamp(2.2rem,1.2rem+4vw,4.5rem)]">
            Let&apos;s talk about your channel
          </RevealHeading>
          <p className="lede mx-auto mt-6">
            Tell us what you&apos;re building. We&apos;ll reply within one working day with honest advice on whether we
            can help.
          </p>
        </div>

        <div className="mt-14 grid gap-8 md:grid-cols-[0.8fr_1.2fr] md:gap-10">
          <div>
            <h2 className="h3 text-gold">Get in touch</h2>
            <ul className="mt-5 grid gap-3">
              {channels.map((c) => (
                <li key={c.label}>
                  <a
                    href={c.href}
                    target={c.href.startsWith("http") ? "_blank" : undefined}
                    rel={c.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="flex items-center gap-4 rounded-2xl bg-char p-4 ring-1 ring-parchment/10 transition-[box-shadow] hover:ring-gold/50"
                  >
                    <span className="grid size-11 flex-none place-items-center rounded-xl bg-(image:--gradient-button) text-ink">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden>
                        <path d={c.icon} />
                      </svg>
                    </span>
                    <span>
                      <span className="block text-sm text-mist">{c.label}</span>
                      <span className="block">{c.value}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-8 max-w-sm text-sm text-mist">
              Projects are paid in full in advance. Setup takes three days, then each video is delivered within five
              working days.
            </p>
          </div>

          <ContactForm />
        </div>
      </div>
    </section>
  );
}
