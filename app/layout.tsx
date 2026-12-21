import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import Preloader from "@/components/Preloader";
import ScrollReveal from "@/components/ScrollReveal";
import { contactInfo } from "@/lib/contact";
import { homeDescription, homeTitle, siteName, siteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: homeTitle, template: `%s | ${siteName}` },
  description: homeDescription,
  other: { "page-type": "service", "site-kind": "other" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ro" data-type="service">
      <body>
        <Preloader />
        <ScrollReveal />
        <a href="#continut" className="skip-link">Sari la conținut</a>
        <SiteHeader />
        <div id="continut" tabIndex={-1}>{children}</div>
        <footer className="site-footer">
          <div className="container">
            <div className="footer-grid">
              <div>
                <Link href="/" className="footer-brand">TD Creative Joinery</Link>
                <p>Mobilier la comandă pentru locuințe și spații comerciale.</p>
              </div>
              <nav aria-label="Legături utile">
                <Link href="/portofoliu">Portofoliu</Link>
                <Link href="/servicii">Servicii</Link>
                <Link href="/magazin">Magazin</Link>
                <Link href="/despre-noi">Despre atelier</Link>
              </nav>
              <div>
                <Link href="/contact">Contact</Link>
                <address className="footer-contact">
                  <a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a>
                  <a href={contactInfo.phoneHref}>{contactInfo.phone}</a>
                </address>
              </div>
            </div>
            <p className="footer-legal">© {new Date().getFullYear()} TD Creative Joinery</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
