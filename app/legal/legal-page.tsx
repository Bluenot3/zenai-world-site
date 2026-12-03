import ExploreZEN from "../components/zen/ExploreZEN";
import BrandMark from "../components/zen/BrandMark";
import Image from "../site-image";
import Link from "next/link";
import type { ReactNode } from "react";
import { TreasuryBackdrop, TreasuryPageFrame } from "../treasury-chrome";
import styles from "./legal.module.css";

const policyLinks = [
  ["Privacy", "/privacy-policy"],
  ["Terms", "/terms-and-conditions"],
  ["Refunds", "/refund-policy"],
  ["Accessibility", "/accessibility-statement"],
] as const;

export function LegalPage({
  title,
  summary,
  children,
}: {
  title: string;
  summary: string;
  children: ReactNode;
}) {
  return (
    <div className={styles.page}>
      <TreasuryBackdrop variant="legal" />
      <TreasuryPageFrame chapter="PUBLIC POLICY" serial="ZEN-LEGAL-MMXXVI" />
      <header className={styles.header}>
        <Link className={styles.brand} href="/">
          <BrandMark size={34} tone="ink"/>
          ZEN AI CO.
        </Link>
        <Link className={styles.back} href="/">← Back to ZEN</Link>
      </header>
      <main id="zen-main-content" tabIndex={-1} className={styles.layout}>
        <nav className={styles.nav} aria-label="Legal documents">
          <span className={styles.navLabel}>Legal &amp; support</span>
          <Link href="/about-zen">About ZEN</Link><Link href="/zen-ecosystem">The ecosystem</Link>
          {policyLinks.map(([label, href]) => (
            <Link key={href} href={href}>{label}</Link>
          ))}
        </nav>
        <article className={styles.article}>
          <span className={styles.eyebrow}>ZEN AI Co. · Public policy</span>
          <h1>{title}</h1>
          <p className={styles.summary}>{summary}</p>
          {children}
          <div className={styles.contact}>
            Questions or requests:{" "}
            <a href="mailto:HUXLEY@ZENAI.BIZ">HUXLEY@ZENAI.BIZ</a>
          </div>
        </article>
      <ExploreZEN/>
      </main>
    </div>
  );
}

export function PolicySection({
  number,
  title,
  children,
}: {
  number: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className={styles.section}>
      <span className={styles.number}>{String(number).padStart(2, "0")}</span>
      <div>
        <h2>{title}</h2>
        {children}
      </div>
    </section>
  );
}
