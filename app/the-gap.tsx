import { InlineLoop, type LoopSource } from "./inline-loop";
import styles from "./the-gap.module.css";

type GapMedia = { poster:string; sources:readonly LoopSource[]; width:number; height:number; hasAudio?:boolean };

export default function TheGap({ media }: { media?: GapMedia } = {}) {
  return (
    <section id="zen-gap" className={styles.section} aria-labelledby="zen-gap-title">
      <div className={`${styles.inner} ${media ? styles.withMedia : ""}`}>
        <div className={styles.copy}>
          <span className={styles.kicker}>The Gap · Connected operations</span>
          <h2 id="zen-gap-title">Every business runs on <em>work nobody sees.</em></h2>
          <p>Intake, approvals, and follow-up fall between tools. ZEN connects those handoffs so your team can see what needs attention and what happens next.</p>
          {media && <small>Illustrative simulation. Outcomes are validated in a pilot for each client.</small>}
        </div>
        {media ? (
          <div className={styles.media}>
            <InlineLoop id="zen-gap-video" {...media} label="The Gap: a ZEN AI Co. workflow simulation" desktopOnly />
          </div>
        ) : (
          <div className={styles.study} aria-label="Example of connecting a workflow">
            <span className={styles.studyLabel}>Example workflow</span>
            {[
              ["01", "One place for incoming work", "Capture requests and the details your team needs."],
              ["02", "A clear point for review", "Route each decision to the right person."],
              ["03", "A record of what happened", "Keep the result and the next step together."],
            ].map(([number, title, description]) => (
              <div className={styles.step} key={number}>
                <span aria-hidden="true">{number}</span>
                <div><strong>{title}</strong><p>{description}</p></div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
