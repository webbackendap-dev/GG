"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function AdminNav({ items }: { items: { href: string; label: string }[] }) {
  const path = usePathname();
  const active = (href: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href));
  return (
    <nav aria-label="Admin" className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
      {items.map((i) => (
        <Link
          key={i.href}
          href={i.href}
          aria-current={active(i.href) ? "page" : undefined}
          className={`flex min-h-10 shrink-0 items-center gap-3 rounded-lg px-3 text-[0.95rem] transition-colors ${
            active(i.href) ? "bg-char text-gold" : "text-parchment/75 hover:text-parchment"
          }`}
        >
          <span className={`diamonds text-[0.55rem] ${active(i.href) ? "text-gold" : "text-transparent"}`} aria-hidden />
          {i.label}
        </Link>
      ))}
    </nav>
  );
}
