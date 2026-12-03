import PresidentialFlag from "./presidential-flag";
import styles from "./presidential-recognition.module.css";

const CERTIFICATE = "/recognition/alexander-leschik-presidential-ai-challenge-2026.pdf";

export default function PresidentialRecognition() {
  return (
    <section id="presidential-recognition" className={styles.section} aria-labelledby="presidential-recognition-title" data-motion-scope>
      <PresidentialFlag />
      <div className={styles.shell}>
        <div className={styles.register}>
          <span>United States · Presidential recognition</span>
          <span>2026</span>
        </div>

        <div className={styles.grid}>
          <div className={styles.copy}>
            <span className={styles.eyebrow}>The inaugural U.S. challenge · Recognition, September 2026</span>
            <h2 id="presidential-recognition-title">2026 Presidential <em>AI Challenge.</em></h2>
            <p>ZEN AI Co. founder <strong>Alexander Leschik</strong> was recognized for his contribution to the United States&apos; 2026 Presidential AI Challenge.</p>
            <p className={styles.context}>The certificate bears the signatures of President Donald J. Trump and First Lady Melania Trump.</p>
            <a className={styles.action} href={CERTIFICATE} target="_blank" rel="noopener noreferrer">
              View the original certificate <span aria-hidden="true">↗</span>
            </a>
          </div>

          <figure className={styles.record}>
            <div className={styles.frame}>
              <span className={styles.corner} data-corner="tl" aria-hidden="true" />
              <span className={styles.corner} data-corner="tr" aria-hidden="true" />
              <span className={styles.corner} data-corner="bl" aria-hidden="true" />
              <span className={styles.corner} data-corner="br" aria-hidden="true" />
              <a className={styles.document} href={CERTIFICATE} target="_blank" rel="noopener noreferrer" aria-label="Open Alexander Leschik’s original 2026 Presidential AI Challenge recognition certificate, PDF in a new tab">
                {/* The full original page stays visible; the frame never covers its text. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/recognition/presidential-ai-challenge-2026-1440.webp"
                  srcSet="/recognition/presidential-ai-challenge-2026-640.webp 640w, /recognition/presidential-ai-challenge-2026-960.webp 960w, /recognition/presidential-ai-challenge-2026-1440.webp 1440w, /recognition/presidential-ai-challenge-2026-2400.webp 2400w"
                  sizes="(max-width: 900px) calc(100vw - 72px), (max-width: 1480px) 55vw, 760px"
                  width={2400} height={1855} loading="lazy" decoding="async"
                  alt="Presidential AI Challenge certificate naming Alexander Leschik, in recognition of his contribution to the 2026 Presidential AI Challenge, signed by Donald J. Trump and Melania Trump."
                />
                <span className={styles.open}>Open original <span aria-hidden="true">↗</span></span>
              </a>
            </div>
            <figcaption><span>Alexander Leschik · Founder, ZEN AI Co.</span><span>Recognition of contribution · 2026</span></figcaption>
          </figure>
        </div>

      </div>
    </section>
  );
}
