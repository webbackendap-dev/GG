import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Logomark } from "@/components/brand/Logo";
import { AdminNav } from "@/components/admin/AdminNav";
import { SignInForm } from "@/components/admin/SignInForm";
import { signOut } from "./session";
import { checkAdmin } from "@/lib/admin/auth";
import { sections } from "@/lib/admin/sections";

// The admin renders per request (sign-in check, live data), so navigations
// here are expected to wait for the server rather than show an instant shell.
export const instant = false;

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

const nav = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/leads", label: "Enquiries" },
  ...sections.map((s) => ({ href: `/admin/${s.key}`, label: s.label })),
];

const reasons = {
  "not-configured":
    "Admin login isn't set up yet. Set ADMIN_PASSWORD and ADMIN_SESSION_SECRET (or the Cloudflare Access variables) in the hosting settings.",
  "no-token": "Sign in through Cloudflare Access to use the admin.",
  invalid: "Your sign-in couldn't be verified. Sign out and sign in again.",
  "not-allowed": "This email address isn't on the admin list.",
  "signed-out": "Sign in to edit the website.",
} as const;

async function Gate({ children }: { children: React.ReactNode }) {
  const check = await checkAdmin();
  if (!check.ok) {
    return (
      <main className="mx-auto grid min-h-dvh max-w-md place-items-center px-5 text-center">
        <div className="w-full">
          <Logomark className="mx-auto h-14 w-auto text-gold/80" />
          <h1 className="mt-6 font-[family-name:var(--font-display)] text-3xl">Admin</h1>
          <p className="mt-4 text-mist">{reasons[check.reason]}</p>
          {check.reason === "signed-out" ? <SignInForm /> : null}
          <Link href="/" className="mt-8 inline-block text-gold underline underline-offset-4">
            Back to the website
          </Link>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="border-b border-parchment/10 px-4 py-4 lg:sticky lg:top-0 lg:h-dvh lg:border-b-0 lg:border-r lg:py-6">
        <Link href="/admin" className="mb-4 flex items-center gap-3 px-3 lg:mb-8">
          <Logomark className="h-9 w-auto text-gold" />
          <span className="font-[family-name:var(--font-display)] text-lg">Alayah admin</span>
        </Link>
        <AdminNav items={nav} />
        <div className="mt-4 space-y-2 px-3 text-sm text-mist lg:absolute lg:inset-x-4 lg:bottom-6 lg:mt-0">
          <p className="truncate" title={check.email}>
            {check.email}
          </p>
          <p className="flex gap-4">
            <Link href="/" className="hover:text-gold">
              View site
            </Link>
            {check.mode === "access" ? (
              <a href="/cdn-cgi/access/logout" className="hover:text-gold">
                Sign out
              </a>
            ) : check.mode === "password" ? (
              <form action={signOut}>
                <button type="submit" className="hover:text-gold">
                  Sign out
                </button>
              </form>
            ) : null}
          </p>
        </div>
      </aside>
      <main id="main" className="min-w-0 px-5 py-8 md:px-10 md:py-12">
        {children}
      </main>
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="p-10 text-mist">Loading…</p>}>
      <Gate>{children}</Gate>
    </Suspense>
  );
}
