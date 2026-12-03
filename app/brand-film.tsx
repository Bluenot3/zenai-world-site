import Link from "next/link";
import { InlineLoop, type LoopSource } from "./inline-loop";
import styles from "./brand-film.module.css";

const sources = [
  { src: "/films/zen-brand-film.mp4", type: "video/mp4" },
] as const satisfies readonly LoopSource[];

const paths = [
  ["01", "Improve a workflow", "Automate the handoffs that cost your team time.", "#what-zen-delivers"],
  ["02", "Build with Arsenal", "Put your knowledge and tools to work with AI agents.", "#arsenal"],
  ["03", "Learn by building", "Create and deploy working AI projects.", "/programs"],
] as const;

function EditionLines() {
  return <svg className={styles.lines} viewBox="0 0 680 640" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="zen-edition-lines" x1="62" y1="572" x2="640" y2="40" gradientUnits="userSpaceOnUse">
        <stop stopColor="#6cc6bd" stopOpacity="0"/><stop offset=".35" stopColor="#73baa9" stopOpacity=".45"/>
        <stop offset=".68" stopColor="#dbc898" stopOpacity=".46"/><stop offset="1" stopColor="#96d7c7" stopOpacity="0"/>
      </linearGradient>
    </defs>
    <g stroke="url(#zen-edition-lines)" strokeWidth="1">
      {Array.from({length:15}, (_,i) => <path key={i} d={`M${-75 + i * 18} 650 C${84 + i * 21} 491 ${181 + i * 13} 491 ${244 + i * 13} 350 S${402 + i * 14} 103 ${705 + i * 11} ${31 + i * 13}`}/>)}
      <circle cx="383" cy="312" r="208" strokeDasharray="2 8"/><circle cx="383" cy="312" r="230" strokeOpacity=".36"/>
      <path d="M383 66v26m0 440v26M138 312h27m435 0h28" strokeOpacity=".85"/>
    </g>
    <g fill="#e5d7a9"><circle cx="162" cy="311" r="2.5"/><circle cx="383" cy="91" r="2.5"/><circle cx="602" cy="312" r="2.5"/><circle cx="383" cy="533" r="2.5"/></g>
  </svg>;
}

export default function BrandFilm({ showBusiness, showArsenal, buildHref }: { showBusiness: boolean; showArsenal: boolean; buildHref: string }) {
  return (
    <section id="zen-film" className={styles.feature} aria-labelledby="zen-film-title">
      <div className={styles.inner}>
        <div className={styles.copy}>
          <span className={styles.eyebrow}>Built with ZEN</span>
          <h2 id="zen-film-title">AI built around<br className={styles.break}/> <em>the work you do.</em></h2>
          <p>Put AI to work in your business, build with it in Arsenal, or learn by shipping something real.</p>
          <nav className={styles.paths} aria-label="Ways to work with ZEN">
            {paths.map(([number, title, detail, href]) => (
              <Link key={number} href={number === "01" && !showBusiness ? "/contact?topic=business" : number === "02" && !showArsenal ? buildHref : href} prefetch={false}>
                <span className={styles.number} aria-hidden="true">{number}</span>
                <span><strong>{title}</strong><small>{detail}</small></span>
                <span className={styles.arrow} aria-hidden="true">↗</span>
              </Link>
            ))}
          </nav>
        </div>
        <figure className={styles.stage}>
          <EditionLines />
          <div className={styles.aperture}>
            <InlineLoop id="zen-brand-video" sources={sources} poster="/films/zen-brand-film-poster.webp"
              width={512} height={910} label="ZEN AI Co. ecosystem overview" hasAudio />
          </div>
          <figcaption className={styles.caption}><span>ZEN AI Co.</span><span>Company overview</span></figcaption>
        </figure>
      </div>
    </section>
  );
}
