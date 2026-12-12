import type { Metadata } from "next";
import BrandMark from "../components/zen/BrandMark";
import { ZEN_CANONICAL_ORIGIN, ZEN_ORGANIZATION_ID } from "../seo-data";
import { StructuredData } from "../structured-data";
import { services } from "../../lib/business-services";
import Directory from "./directory";
import stylesheet from "./business.css?url";

const path = "/business-solutions";
const title = "Business Solutions";
const description = "Explore ZEN AI Co.’s custom AI agents, workflow automation, applications, Arsenal workspaces, consulting, and hands-on training.";
export const metadata: Metadata = {
  title, description, alternates: { canonical: path },
  openGraph: {
    type: "website", title: title + " | ZEN AI Co.", siteName: "ZEN AI Co.", description, url: path,
    images: [{ url: "/media/business/vault-2061.webp", width: 2061, height: 763, alt: "ZEN’s Art Deco vault illustration" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/media/business/vault-1484.webp"] },
};

const links = [
  ["Business Solutions", path], ["Programs", "/programs"], ["Public Work", "/work"],
  ["ZEN Weekly", "/zen-weekly"], ["About", "/about-zen"],
];

function SiteLinks() {
  return <>{links.map(([label, href]) =>
    <a key={href} href={href} aria-current={href === path ? "page" : undefined}>{label}</a>
  )}</>;
}

function Wordmark() {
  return <a className="zen-biz-wordmark" href="/" aria-label="ZEN AI Co. home">
    <BrandMark size={44} priority /><strong>ZEN AI Co.</strong>
  </a>;
}

export default function BusinessSolutions() {
  return (
    <main id="zen-main-content" tabIndex={-1} className="zen-biz-page">
      <link rel="stylesheet" href={stylesheet} precedence="zen-business" />
      <StructuredData id="zen-business-services" data={{
        "@context": "https://schema.org", "@type": "OfferCatalog",
        name: title, url: ZEN_CANONICAL_ORIGIN + path,
        itemListElement: services.map(service => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service", name: service.name, description: service.summary,
            provider: { "@id": ZEN_ORGANIZATION_ID }, url: ZEN_CANONICAL_ORIGIN + path + "#" + service.slug,
          },
        })),
      }} />
      <header className="zen-biz-masthead">
        <div className="zen-biz-wrap">
          <Wordmark />
          <nav className="zen-biz-nav" aria-label="Primary"><SiteLinks /></nav>
          <a className="zen-biz-cta" href="/contact?topic=business" data-zen-cta="directory-start" data-zen-destination-key="BUSINESS_TRANSFORM">Start a project</a>
          <details className="zen-biz-menu" name="business-navigation">
            <summary aria-label="Site navigation"><i /><i /></summary>
            <nav aria-label="Mobile navigation"><a href="/">Home</a><SiteLinks /><a href="/partners">Partners</a></nav>
          </details>
        </div>
      </header>

      <section className="zen-biz-banner" aria-labelledby="business-heading">
        <div className="zen-biz-engraving" aria-hidden="true">
          <img src="/media/business/vault-1484.webp" alt="" width={2061} height={763}
            srcSet="/media/business/vault-850.webp 850w, /media/business/vault-1484.webp 1484w, /media/business/vault-2061.webp 2061w"
            sizes="(max-width: 479px) 146vw, (max-width: 720px) 116vw, (max-width: 1100px) 710px, min(61vw, 950px)" fetchPriority="high" />
        </div>
        <div className="zen-biz-wrap">
          <div className="zen-biz-kicker"><span aria-hidden="true" className="zen-biz-flourish">★</span>Service directory</div>
          <h1 id="business-heading">Business <span>Solutions</span></h1>
          <p>We build AI tools, connect the systems you already use, and train your team to run them.</p>
        </div>
      </section>

      <Directory />

      <section className="zen-biz-work" aria-labelledby="business-work">
        <div className="zen-biz-wrap">
          <div className="zen-biz-workHead">
            <h2 id="business-work">Selected work</h2>
            <a href="/about-zen#delivery">View project history</a>
          </div>
          <div className="zen-biz-projects">
            <article>
              <span className="zen-biz-kicker">Custom applications</span>
              <h3>Forward Movers</h3>
              <p>We built a quoting application that uses room scans to help a moving team prepare estimates.</p>
              <a href="#custom-apps">Explore custom applications</a>
            </article>
            <article>
              <span className="zen-biz-kicker">Systems integration</span>
              <h3>Pop-Up Pastries &amp; Treats</h3>
              <p>We built and tested a fundraising system that connects individual campaign links, Stripe checkout, and administrative dashboards.</p>
              <a href="#integrations">Explore systems integration</a>
            </article>
          </div>
        </div>
      </section>

      <section className="zen-biz-closeout" aria-labelledby="business-inquiry">
        <div className="zen-biz-wrap">
          <div>
            <h2 id="business-inquiry">Where does work slow down?</h2>
            <p>Tell us about one task, who handles it, and what you’d like to change.</p>
          </div>
          <a className="zen-biz-cta" href="/contact?topic=business" data-zen-cta="directory-project" data-zen-destination-key="BUSINESS_TRANSFORM">Discuss a project</a>
        </div>
      </section>
      <footer className="zen-biz-footer">
        <div className="zen-biz-wrap">
          <Wordmark />
          <nav aria-label="Footer">
            <a href="/zen-ecosystem">Ecosystem</a><a href="/partners">Partners</a>
            <a href="/contact">Contact</a><a href="/privacy-policy">Privacy</a>
            <a href="/terms-and-conditions">Terms</a><a href="/accessibility-statement">Accessibility</a>
          </nav>
        </div>
      </footer>
    </main>
  );
}
