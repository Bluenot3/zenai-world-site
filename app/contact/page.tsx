import ExploreZEN from "../components/zen/ExploreZEN";
import BrandMark from "../components/zen/BrandMark";
import EcosystemContext from "../components/zen/EcosystemContext";
import type { Metadata } from "next";
import Image from "../site-image";
import Link from "next/link";
import { findService } from "../../lib/business-services";
import { CONTACT_TOPICS, contactEmailUrl, contactTopic, ZEN_CONTACT_EMAIL } from "../../lib/contact-links";
import { TreasuryBackdrop, TreasuryPageFrame } from "../treasury-chrome";
import styles from "./contact.module.css";

export const metadata: Metadata = {
  title: "Contact ZEN",
  description: "Discuss program availability, a business solution, a partnership, or an access question with ZEN AI Co.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ topic?: string; program?: string; service?: string }> }) {
  const params = await searchParams;
  const topic = contactTopic(params.topic ?? params.program);
  const service = topic === CONTACT_TOPICS.business ? findService(params.service) : undefined;
  const subject = service ? "ZEN project inquiry — " + service.name : topic.subject;
  const email = contactEmailUrl(subject) + (service
    ? "&body=" + encodeURIComponent([
        "Hello ZEN team,",
        "I’d like to discuss " + service.name + ".",
        service.inquiry + "\n",
        "Preferred timing and next step\n",
        "Name and organization\n",
      ].join("\n\n"))
    : "");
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
        <h1 id="contact-title">{service ? service.name + " inquiry" : topic.title}</h1>
        <p className={styles.detail}>{service?.inquiry ?? topic.detail}</p>
        <div className={styles.contactCard}>
          <span>Email ZEN AI Co.</span>
          <a className={styles.email} href={email}>{ZEN_CONTACT_EMAIL}</a>
          <a className={styles.action} href={email}>Open an email inquiry <span aria-hidden="true">→</span></a>
          <p>This opens your email app with the subject filled in. If no app opens, copy the address above into your email service. Nothing is submitted until you send your email.</p>
        </div>
        <nav className={styles.topics} aria-label="Other ways to begin">
          <Link href="/programs">Explore programs →</Link>
          <Link href="/start">Arsenal account access →</Link>
          <a href="/business-solutions">Explore business solutions</a>
          <Link href="/legacy-dossier">Read the founding record →</Link>
        </nav>
      </section>
      <EcosystemContext chapter="contact"/>
    <ExploreZEN/>
    </main>
  );
}
