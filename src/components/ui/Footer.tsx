import Link from "next/link";
import { nav, site } from "@/lib/site";
import { getServices } from "@/lib/data";
import { Logomark, Logotype } from "@/components/brand/Logo";

// Simple single-path glyphs (24x24) for the social links in site.ts
const socialIcons: Record<string, string> = {
  YouTube:
    "M23 7.2a3 3 0 00-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 001 7.2 31 31 0 00.5 12a31 31 0 00.5 4.8 3 3 0 002.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 002.1-2.1 31 31 0 00.5-4.8 31 31 0 00-.5-4.8zM9.8 15V9l5.7 3z",
  Instagram:
    "M12 2.2c3.2 0 3.6 0 4.8.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-3.3-.1-4.8-1.7-4.9-4.9C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8C2.4 3.9 3.9 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2zm0 4.7a5.1 5.1 0 100 10.2 5.1 5.1 0 000-10.2zm0 8.4a3.3 3.3 0 110-6.6 3.3 3.3 0 010 6.6zm5.3-9.8a1.2 1.2 0 100 2.4 1.2 1.2 0 000-2.4z",
  LinkedIn:
    "M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.3V9h3.4v1.6c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5v6.2zM5.3 7.4a2.1 2.1 0 110-4.2 2.1 2.1 0 010 4.2zM7.1 20.5H3.5V9h3.6v11.5zM22.2 0H1.8C.8 0 0 .8 0 1.7v20.6c0 .9.8 1.7 1.8 1.7h20.4c1 0 1.8-.8 1.8-1.7V1.7C24 .8 23.2 0 22.2 0z",
};

export async function Footer() {
  const services = await getServices();

  return (
    <footer className="relative overflow-hidden border-t border-gold/15 bg-ink">
      {/* Watermark, as on the brand letterhead */}
      <Logomark className="pointer-events-none absolute -right-10 -top-16 h-[30rem] w-auto text-gold/[0.04]" />

      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] md:px-8 md:py-20">
        <div>
          <Link href="/" aria-label="Alayah Production, home" className="inline-flex items-center gap-4">
            <Logomark className="h-16 w-auto text-gold" />
            <Logotype className="w-40 text-parchment" />
          </Link>
          <p className="mt-6 max-w-xs text-[0.95rem] text-mist">
            Helping Muslim entrepreneurs create Sharia-compliant content that drives leads.
          </p>
          <ul className="mt-6 flex gap-2">
            {site.socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  aria-label={s.label}
                  className="grid size-11 place-items-center rounded-full text-parchment/80 ring-1 ring-parchment/15 transition-colors hover:text-gold hover:ring-gold/50"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                    <path d={socialIcons[s.label]} />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="h3 text-gold">Pages</h2>
          <ul className="mt-5 space-y-3 text-[0.95rem]">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="text-parchment/80 hover:text-gold">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="h3 text-gold">Services</h2>
          <ul className="mt-5 space-y-3 text-[0.95rem]">
            {services.map((s) => (
              <li key={s.name}>
                <Link href="/services" className="text-parchment/80 hover:text-gold">
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="h3 text-gold">Contact</h2>
          <dl className="mt-5 space-y-3 text-[0.95rem]">
            <div>
              <dt className="text-mist">Email</dt>
              <dd>
                <a href={`mailto:${site.email}`} className="hover:text-gold">
                  {site.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-mist">Phone and WhatsApp</dt>
              <dd>
                <a href={`https://wa.me/${site.whatsapp}`} className="hover:text-gold">
                  {site.phoneDisplay}
                </a>
              </dd>
            </div>
          </dl>
          <Link href="/contact" className="btn btn-gold mt-6">
            Book a strategy call
          </Link>
        </div>
      </div>

      <div className="rule-gold opacity-40" />
      <p className="relative mx-auto max-w-7xl px-5 py-6 text-sm text-mist md:px-8">
        © 2026 Alayah Production. All rights reserved.
      </p>
    </footer>
  );
}
