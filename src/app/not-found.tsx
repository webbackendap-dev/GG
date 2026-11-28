import Link from "next/link";
import { Logomark } from "@/components/brand/Logo";
import { Header } from "@/components/ui/Header";
import { Footer } from "@/components/ui/Footer";

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main">
    <section className="mx-auto grid min-h-[80dvh] max-w-xl place-items-center px-5 pt-[var(--header-h)] text-center">
      <div>
        <Logomark className="mx-auto h-20 w-auto text-gold/70" />
        <h1 className="display mt-8 text-4xl md:text-5xl">This page isn&apos;t here</h1>
        <p className="lede mx-auto mt-4">The link may be old or mistyped. The breakdowns are on the home page.</p>
        <Link href="/" className="btn btn-gold mt-8">
          Go to the home page
        </Link>
      </div>
    </section>
      </main>
      <Footer />
    </>
  );
}
