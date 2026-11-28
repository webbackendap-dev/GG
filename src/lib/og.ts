import type { Metadata } from "next";
import { site } from "@/lib/site";

/**
 * Per-page social + canonical metadata. Share images are static JPEGs in
 * public/og/ (regenerate with `python scripts/og-images.py`). A page's
 * `openGraph` replaces the layout's, so the shared fields are repeated here.
 */
export function pageMeta({ path, image, alt }: { path: string; image: string; alt: string }): Metadata {
  const images = [{ url: `/og/${image}.jpg`, width: 1200, height: 630, alt }];
  return {
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: site.name, locale: "en", url: path, images },
    twitter: { card: "summary_large_image", images },
  };
}
