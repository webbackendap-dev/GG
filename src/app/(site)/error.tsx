"use client";

import Link from "next/link";
import { useEffect } from "react";
import { site } from "@/lib/site";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="mx-auto max-w-2xl px-5 pb-24 pt-[calc(var(--header-h)+5rem)] text-center md:px-8">
      <h1 className="h2">Something went wrong</h1>
      <p className="lede mx-auto mt-6">
        This page couldn&apos;t load. Try again, or email{" "}
        <a href={`mailto:${site.email}`} className="text-gold underline">
          {site.email}
        </a>
        .
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <button type="button" onClick={reset} className="btn btn-gold">
          Try again
        </button>
        <Link href="/" className="btn ring-1 ring-gold/40">
          Back to home
        </Link>
      </div>
    </section>
  );
}
