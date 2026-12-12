import { Fragment } from "react";
import CapabilityArt from "./capability-art";
import Link from "next/link";
import styles from "./national-first-monument.module.css";
import CertificateShowcase from "./certificate-showcase";

const GARDEN_PROJECT = [
  ["Learn", "Can the garden club plant tomatoes this week? Compare an AI answer with the school’s planting calendar. Which details did it miss?"],
  ["Build", "Make an app that takes a vegetable and a date. Ask it to explain the planting advice and show the calendar entry it used."],
  ["Deploy", "Publish a test version for your club. Ask a classmate to try a vegetable the calendar doesn’t cover. Can the app admit it doesn’t know?"],
  ["Prove", "Keep the original answer, the fix and the new result. Show how you tested the change and explain why the club can trust the advice."],
] as const;

export default function NationalFirstMonument() {
  return (
    <section id="national-first" className={styles.monument}>
      <div className={styles.aurora} aria-hidden="true" />
      <div className={styles.microprint} aria-hidden="true">
        ZEN AI CO. · YOUTH INTELLIGENCE LITERACY · UNITED STATES · HUMAN
        CAPABILITY · BUILD · VERIFY · ADVANCE ·
      </div>
      <div className={styles.frame} aria-hidden="true">
        <span>01</span>
        <span>US</span>
        <span>AI</span>
        <span>MMXXIII</span>
      </div>

      <header className={styles.register} data-reveal data-motion-scope>
        <span>National capability record · first edition</span>
        <strong>ZEN AI Co. / AI Pioneer</strong>
        <span>No. US–YL–0001</span>
      </header>

      <CertificateShowcase />

      <div className={styles.grid}>
        <div className={styles.claim} data-reveal data-motion-scope>
          <span className={styles.kicker}>AI Pioneer · Ages 11–18</span>
          <h2>Working AI.<span>Made by students.</span></h2>
          <p className={styles.historyLine}>What would you build for your school?</p>
          <p className={styles.statement}>Students pick a problem, build an AI app and put it online for others to try. They check its answers against sources they trust and show how they improved it.</p>
          <div className={styles.actions}>
            <a
              href="https://arsenal.world/programs/pioneer"
              target="_blank"
              rel="noopener noreferrer"
            >
              Open AI Pioneer <span aria-hidden="true">↗</span>
            </a>
            <Link href="/work?category=accomplishments">
              See the founding record <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        <aside className={styles.learningRecord} data-motion-scope aria-label="The AI Pioneer learning pathway">
          <div className={styles.learningRegister}>Sample project <span>AI Pioneer</span></div>
          <h3>A school garden guide</h3>
          <div className={styles.project} role="radiogroup" aria-label="Explore the four stages of the sample project">
            <CapabilityArt kind="method" id="pioneer-method" />
            {GARDEN_PROJECT.map(([stage, detail], index) => (
              <Fragment key={stage}>
                <input type="radio" name="garden-stage" id={`garden-${stage}`} aria-describedby={`garden-detail-${stage}`} defaultChecked={index === 0} />
                <label htmlFor={`garden-${stage}`}>{stage}</label>
                <p id={`garden-detail-${stage}`}>{detail}</p>
              </Fragment>
            ))}
          </div>
          <Link href="/pioneer-outcomes">Explore the Pioneer story <span aria-hidden="true">→</span></Link>
        </aside>
      </div>

      <details className={styles.recordDisclosure}>
      <summary><span>Behind the founding program</span><strong>Curriculum, collaboration &amp; the ZEN distinction</strong><i aria-hidden="true" /></summary>
      <section
        className={styles.exchange}
        aria-labelledby="curriculum-sharing-title"
        data-reveal data-motion-scope
      >
        <header className={styles.exchangeRegister}>
          <span>Curriculum-sharing record · Washington, D.C.</span>
          <strong>AI Pioneer / second year</strong>
          <span>Record 02–FIELD</span>
        </header>

        <div className={styles.exchangeGrid}>
          <div className={styles.exchangeCopy}>
            <span className={styles.kicker}>Invited to share what was working</span>
            <h3 id="curriculum-sharing-title">
              While the field compared approaches, ZEN&apos;s students were
              already building.
            </h3>
            <p>
              During AI Pioneer&apos;s second year, Booz Allen Hamilton invited
              ZEN AI Co. founder Alex Leschik to multiple AI literacy
              curriculum-sharing sessions. The first followed a Boys &amp; Girls
              Clubs of Greater Washington gathering recognizing ZEN&apos;s early
              work and brought participants from Booz Allen&apos;s AI teams into
              the discussion from multiple locations.
            </p>
            <p>
              The conversation surfaced a practical gap: familiar,
              explanation-first approaches had not created durable AI literacy
              for learners ages 11 through 18. ZEN brought a different
              standard—students should design, build, and launch apps,
              components, and working demonstrations they can explain.
            </p>
          </div>

          <aside className={styles.exchangeProof} aria-label="The ZEN curriculum distinction">
            <span className={styles.exchangeProofLabel}>The distinction</span>
            <strong>
              Not exposure.
              <em>Capability.</em>
            </strong>
            <p>
              Long before “build with AI” became common language, creation was
              already the curriculum.
            </p>
            <div className={styles.exchangeSequence}>
              <div>
                <span>01</span>
                <strong>Learn</strong>
                <small>Understand the system</small>
              </div>
              <div>
                <span>02</span>
                <strong>Build</strong>
                <small>Create the component</small>
              </div>
              <div>
                <span>03</span>
                <strong>Launch</strong>
                <small>Make the proof visible</small>
              </div>
            </div>
          </aside>
        </div>

        <footer className={styles.exchangeFoot}>
          <span>
            Founder record · supporting correspondence and chronology retained
            in the ZEN archive
          </span>
          <strong>Expanded public record forthcoming</strong>
        </footer>
      </section>
      </details>

      <footer className={styles.footer}>
        <span>Established MMXXIII · Washington, D.C.</span>
        <span>Learn · Build · Deploy · Prove</span>
        <span>ZEN AI Co. initiative · Human-led by design</span>
      </footer>
    </section>
  );
}
