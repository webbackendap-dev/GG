import type { Metadata, Viewport } from "next";
import { Cinzel, Inter } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/site";

// Cinzel stands in for Trajan Pro (Adobe-licensed); swap via --font-display.
const cinzel = Cinzel({ variable: "--font-cinzel", subsets: ["latin"], display: "swap" });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Alayah Production: Sharia-compliant video editing for Muslim brands",
    template: "%s | Alayah Production",
  },
  description: site.description,
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en",
    images: [{ url: "/og/home.jpg", width: 1200, height: 630, alt: site.name }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#161616",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${cinzel.variable} ${inter.variable}`}>
      <body className="min-h-dvh">
        {children}
      </body>
    </html>
  );
}
