import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist } from "next/font/google";
import { products } from "@/content/products";
import { education, profile, skills } from "@/content/profile";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display", axes: ["opsz", "wdth"] });
const text = Geist({ subsets: ["latin"], variable: "--font-text" });

const title = "Kashif Ali Rajper: Technical Lead, Full Stack & AI Engineer, Founder of Wraplet";
const description = "Seven games, seven apps and AI products by Kashif Ali Rajper, Technical Lead and founder of Wraplet in Karachi. Scroll, and each one builds itself.";

export const metadata: Metadata = {
  metadataBase: new URL(profile.url),
  title: { default: title, template: "%s | Kashif Ali Rajper" },
  description,
  alternates: { canonical: "/" },
  authors: [{ name: profile.name, url: profile.url }],
  openGraph: { title: "Kashif Ali Rajper builds games, apps and AI", description, url: "/", siteName: "Kashif Ali Rajper", type: "website", images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "A rickshaw piled high with toy versions of games and apps, beside the name Kashif Ali Rajper" }] },
  twitter: { card: "summary_large_image", title: "Kashif Ali Rajper builds games, apps and AI", description, images: ["/og.jpg"] },
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }] },
};
export const viewport: Viewport = { themeColor: "#FBF8EF" };

/** Structured professional information for search engines. Same facts as the page. */
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person", "@id": `${profile.url}/#kashif`, name: profile.name, url: profile.url, image: `${profile.url}/kashif-portrait.webp`, email: `mailto:${profile.email}`,
      jobTitle: "Technical Lead", worksFor: { "@type": "Organization", name: "Elevatech Solutions", url: "https://elevatechsol.com/" },
      description: profile.summary, address: { "@type": "PostalAddress", addressLocality: "Karachi", addressCountry: "PK" },
      alumniOf: { "@type": "CollegeOrUniversity", name: education.school }, knowsLanguage: ["en", "ur"],
      knowsAbout: skills.flatMap((s) => s.items), sameAs: [profile.linkedin, profile.github, profile.wraplet],
    },
    { "@type": "Organization", "@id": `${profile.wraplet}#org`, name: "Wraplet", url: profile.wraplet, email: profile.wrapletEmail, founder: { "@id": `${profile.url}/#kashif` } },
    { "@type": "WebSite", "@id": `${profile.url}/#site`, url: profile.url, name: "Kashif Ali Rajper", publisher: { "@id": `${profile.url}/#kashif` } },
    { "@type": "ItemList", name: "Products", itemListElement: products.map((p, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "SoftwareApplication", name: p.name, description: p.line, applicationCategory: p.kind, operatingSystem: p.platform, url: p.links[0].href, creator: { "@id": `${profile.url}/#kashif` } } })) },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`} suppressHydrationWarning>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      </body>
    </html>
  );
}
