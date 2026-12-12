"use client";

import type { CSSProperties } from "react";
import styles from "./arsenal-vector-scenes.module.css";

/*
 * The official ZEN AI Literacy Program credential, animated.
 *
 * The certificate itself is the issued artwork (the same file as
 * /media/zen-ai-co-credential.pdf), never redrawn. Every motion layer sits on
 * top of it at the measured position of the element it brings to life, so
 * the printed document always stays exactly as students receive it.
 */

/** Blue jewels set into the engraved border, measured from the artwork (% of width, % of height). */
const JEWELS: ReadonlyArray<readonly [number, number]> = [
  [59.47, 13.28], [8.89, 61.4], [40.29, 13.18], [39.48, 80.45], [44.02, 82.86], [83.09, 87.14],
  [52.75, 74.26], [93.4, 34.86], [55.5, 82.83], [16.72, 87.27], [90.93, 61.38], [51.1, 10.49],
  [12.19, 11.6], [5.56, 66.45], [47.01, 74.24], [7.67, 49.45], [64.1, 18.02], [61.82, 19.12],
  [35.63, 18.1], [6.33, 35.38], [88.68, 89.27], [87.62, 12.17],
];
/** The four guilloché corner rosettes. */
const ROSETTES: ReadonlyArray<readonly [number, number]> = [[7.4, 8.6], [92.6, 8.6], [7.4, 83.4], [92.6, 83.4]];

const SOURCES = "/media/zen-ai-co-credential-640.webp 640w, /media/zen-ai-co-credential-960.webp 960w, /media/zen-ai-co-credential-1600.webp 1600w, /media/zen-ai-co-credential-2400.webp 2400w";

export default function ArsenalCredentialEdition({ running }: { running: boolean }) {
  return <div className={styles.scene} data-running={running}>
    <div className={styles.plate} aria-hidden="true">
      <span className={styles.plateTitle}>THE ARSENAL COLLECTION · OFFICIAL CREDENTIAL</span>
      <span className={styles.plateNumber}>No. 03</span>
      <span className={styles.plateFoot}><i />ZEN AI LITERACY PROGRAM · AWARDED ON COMPLETION</span>
      <span className={styles.plateVerify}>VERIFY · ZENAI.WORLD</span>
    </div>
    <div className={styles.floor} aria-hidden="true" />
    <div className={styles.float}>
      <div className={styles.credential}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/media/zen-ai-co-credential-1600.webp" srcSet={SOURCES} sizes="(max-width: 820px) 92vw, 760px" width={2400} height={1600} alt="" decoding="async" loading="lazy" draggable={false} />
        <span className={styles.sheen} aria-hidden="true" />
        <span className={styles.foil} aria-hidden="true" />
        {ROSETTES.map(([x, y], i) => <i key={`r${i}`} className={styles.rosette} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * -1.7}s` } as CSSProperties} aria-hidden="true" />)}
        {JEWELS.map(([x, y], i) => <i key={`j${i}`} className={styles.jewel} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${((i * 0.73) % 4.4).toFixed(2)}s`, "--jewel-scale": (0.75 + ((i * 37) % 10) / 20).toFixed(2) } as CSSProperties} aria-hidden="true" />)}
        <span className={styles.medallionRays} aria-hidden="true" />
        <span className={styles.medallionGlint} aria-hidden="true" />
        <span className={styles.nameLine} aria-hidden="true"><span className={styles.name}>Future AI Pioneer</span><i className={styles.nib} /></span>
        <span className={styles.nameRule} aria-hidden="true" />
        <span className={styles.scan} aria-hidden="true" />
        <span className={styles.qr} aria-hidden="true" />
        <span className={styles.verify} aria-hidden="true"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 8.4 2.8 2.7 6.2-6.4" /></svg>SCAN TO VERIFY</span>
      </div>
    </div>
  </div>;
}
