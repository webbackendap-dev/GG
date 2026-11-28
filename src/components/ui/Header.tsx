"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { nav } from "@/lib/site";
import { LogoLockup } from "@/components/brand/Logo";

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow,backdrop-filter] duration-500 ${
        scrolled
          ? "bg-ink/80 shadow-[0_1px_0_rgb(219_170_51/0.18)] backdrop-blur-md"
          : "bg-transparent"
      }`}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded focus:bg-gold focus:px-3 focus:py-2 focus:text-ink"
      >
        Skip to content
      </a>
      <div className="mx-auto flex h-[var(--header-h)] max-w-7xl items-center justify-between px-5 md:px-8">
        <Link href="/" aria-label="Alayah Production, home">
          <LogoLockup />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`relative py-2 text-[0.95rem] transition-colors hover:text-gold ${
                isActive(item.href) ? "text-gold" : "text-parchment/80"
              }`}
            >
              {item.label}
              {isActive(item.href) ? (
                <span className="absolute inset-x-0 -bottom-0.5 h-px bg-gold" aria-hidden />
              ) : null}
            </Link>
          ))}
          <Link href="/contact" className="btn btn-gold min-h-10 px-5 text-sm">
            Get started
          </Link>
        </nav>

        <button
          type="button"
          className="grid size-11 place-items-center rounded-full text-parchment lg:hidden"
          aria-label="Open menu"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          <svg width="22" height="14" viewBox="0 0 22 14" aria-hidden>
            <path d="M0 1h22M0 7h22M8 13h14" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </button>
      </div>

      <dialog
        ref={dialogRef}
        onClose={() => setOpen(false)}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-ink p-0 text-parchment"
        aria-label="Menu"
      >
        <div className="flex h-[var(--header-h)] items-center justify-between px-5">
          <LogoLockup />
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
              <path d="M1 1l16 16M17 1L1 17" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </button>
        </div>
        <nav aria-label="Mobile" className="flex flex-col gap-1 px-5 pt-8">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              onClick={() => setOpen(false)}
              className={`font-[family-name:var(--font-display)] text-4xl leading-[1.4] ${
                isActive(item.href) ? "text-gold" : "text-parchment"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <Link href="/contact" className="btn btn-gold mt-8 self-start" onClick={() => setOpen(false)}>
            Book a strategy call
          </Link>
        </nav>
      </dialog>
    </header>
  );
}
