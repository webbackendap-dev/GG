import { site } from "@/lib/site";
import { Header } from "@/components/ui/Header";
import { Footer } from "@/components/ui/Footer";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { JsonLd } from "@/components/seo/JsonLd";

/** Public website chrome. The admin (/admin) has its own layout. */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <JsonLd
        data={{
          "@type": "ProfessionalService",
          "@id": `${site.url}/#org`,
          name: site.name,
          url: site.url,
          logo: `${site.url}/brand/logomark.svg`,
          image: `${site.url}/og/home.jpg`,
          description: site.description,
          slogan: site.tagline,
          email: site.email,
          areaServed: "Worldwide",
          address: { "@type": "PostalAddress", addressCountry: "PK" },
        }}
      />
      <SmoothScroll />
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
