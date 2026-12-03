import Link from "next/link";
import styles from "./contact/contact.module.css";

export default function NotFound() {
  return <main id="zen-main-content" tabIndex={-1} className={styles.shell}><section className={styles.content}>
    <p className={styles.eyebrow}>ZEN AI Co. / 404</p>
    <h1>This page isn’t available.</h1>
    <p className={styles.detail}>The link may be out of date, or the page may no longer be public. Continue with one of these destinations.</p>
    <nav className={styles.topics} aria-label="Continue exploring ZEN">
      <Link href="/">ZEN home →</Link><Link href="/programs">Explore programs →</Link><Link href="/legacy-dossier">Founding record →</Link><Link href="/contact?topic=support">Get help →</Link>
    </nav>
  </section></main>;
}
