import ExploreZEN from "../components/zen/ExploreZEN";
import BrandMark from "../components/zen/BrandMark";
import type { Metadata } from "next";
import Link from "next/link";
import { HomeNavigation, MapButton } from "../home-navigation";
import PioneerExplorer from "./pioneer-explorer";
import styles from "./pioneer-outcomes.module.css";

export const metadata: Metadata = {
  title: "AI Pioneer Outcomes Explorer",
  description: "Explore the AI Pioneer story through interactive visualizations of 34,300 modeled records across the 2024–2026 cohorts. Synthetic data for program design, not observed results.",
  alternates: { canonical: "/pioneer-outcomes" },
};

const ledger = [
  { heading: "Explore", copy: "The ZEN story and its public record", links: [["ZEN home", "/"], ["AI Pioneer outcomes", "/pioneer-outcomes"], ["Legacy dossier", "/legacy-dossier"], ["Public work", "/work"], ["Gallery", "/gallery"], ["ZEN Weekly", "/zen-weekly"]] },
  { heading: "Build & learn", copy: "Turn intelligence into capability", links: [["Build with Arsenal", "https://arsenal.world"], ["Programs", "/programs"], ["Partner with ZEN", "/partners"], ["Contact", "/contact"]] },
] as const;

export default function PioneerOutcomesPage() {
  return <HomeNavigation ledger={ledger} managedNavigation={[]}>
    <main id="zen-main-content" tabIndex={-1} className={styles.shell}>
      <header className={styles.header}>
        <Link href="/" className={styles.brand}><BrandMark size={40} tone="ink"/><span>ZEN AI Co.<small>THE PIONEER STORY</small></span></Link>
        <nav aria-label="Pioneer navigation"><Link href="/legacy-dossier">Founding record</Link><a href="https://arsenal.world/programs/pioneer" target="_blank" rel="noopener noreferrer">AI Pioneer</a><MapButton className={styles.map}>ZEN Map</MapButton></nav>
      </header>
      <PioneerExplorer />
    </main>
    <ExploreZEN/>
  </HomeNavigation>;
}
