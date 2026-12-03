import ExploreZEN from "../components/zen/ExploreZEN";
import BrandMark from "../components/zen/BrandMark";
import EcosystemContext from "../components/zen/EcosystemContext";
import type { Metadata } from "next";
import Image from "../site-image";
import Link from "next/link";
import { CONTACT_TOPICS, contactEmailUrl, contactTopic, ZEN_CONTACT_EMAIL } from "../../lib/contact-links";
import { TreasuryBackdrop, TreasuryPageFrame } from "../treasury-chrome";
import styles from "./contact.module.css";

export const metadata: Metadata = {
  title: "Contact ZEN",
  description: "Discuss program availability, a business solution, a partnership, or an access question with ZEN AI Co.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ topic?: string; program?: string }> }) {
  const params = await searchParams;
  const topic = contactTopic(params.topic ?? params.program);
  return (
    <main id="zen-main-content" tabIndex={-1} className={styles.shell}>
      <TreasuryBackdrop variant="charter" />
      <TreasuryPageFrame chapter="CONVERSATION / 01" serial="ZEN-CONTACT" />
      <header className={styles.topbar}>
        <Link className={styles.brand} href="/"><BrandMark size={38} tone="ink"/><strong>ZEN AI Co.</strong></Link>
        <nav aria-label="Contact navigation"><Link href="/programs">Programs</Link><Link href="/">Home</Link></nav>
      </header>
      <section className={styles.content} aria-labelledby="contact-title">
        <p className={styles.eyebrow}>A clear next step</p>
        <h1 id="contact-title">{topic.title}</h1>
        <p className={styles.detail}>{topic.detail}</p>
        <div className={styles.contactCard}>
          <span>Email ZEN AI Co.</span>
          <a className={styles.email} href={contactEmailUrl(topic.subject)}>{ZEN_CONTACT_EMAIL}</a>
          <a className={styles.action} href={contactEmailUrl(topic.subject)}>Open an email inquiry <span aria-hidden="true">→</span></a>
          <p>This opens your email app with the subject filled in. If no app opens, copy the address above into your email service. Nothing is submitted until you send your email.</p>
        </div>
        <nav className={styles.topics} aria-label="Other ways to begin">
          <Link href="/programs">Explore programs →</Link>
          <Link href="/start">Arsenal account access →</Link>
          {topic !== CONTACT_TOPICS.business && <Link href="/contact?topic=business">Discuss a business solution →</Link>}
          <Link href="/legacy-dossier">Read the founding record →</Link>
        </nav>
      </section>
      <EcosystemContext chapter="contact"/>
    <ExploreZEN/>
    </main>
  );
}
