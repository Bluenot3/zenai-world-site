"use client";

import Link from "next/link";
import styles from "./contact/contact.module.css";

export default function PageError({ reset }: { reset: () => void }) {
  return <main id="zen-main-content" tabIndex={-1} className={styles.shell}><section className={styles.content}>
    <p className={styles.eyebrow}>ZEN AI Co.</p><h1>We couldn’t load this page.</h1>
    <p className={styles.detail}>Try loading it again, or contact ZEN for help finding what you need.</p>
    <button className={styles.action} onClick={reset}>Try again</button>
    <nav className={styles.topics} aria-label="Page recovery"><Link href="/">ZEN home →</Link><Link href="/contact?topic=support">Get help →</Link></nav>
  </section></main>;
}
